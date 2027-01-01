import { renderCalendar } from "./components/calendar";
import { renderSlots } from "./components/slots";
import { getScheduleSlots, getWorkingDays } from "./services/scheduleService";
import { getDoctorState } from "./state/doctor.state";
import type { ScheduleDate, Slot } from "./types/schedule";
import { ScheduleApiError } from "./types/schedule";
import { addMonthsClamped, formatDate, getTodayInVietnam, toDate, toDateText } from "./utils/scheduleDate";
import type { ScheduleElements } from "./scheduleElement";

const SCHEDULE_STORAGE_KEY = "selected_schedule";
const MAX_MONTHS = 3;

interface SavedScheduleSelection {
    doctorId: number;
    date: string;
    scheduleId: number;
    timeSlotId: number;
    startTime?: string;
    endTime?: string;
    reason: string;
    note: string;
}

// Chuyển JSON đã lưu thành lựa chọn có cấu trúc hợp lệ; trả null nếu dữ liệu sai định dạng.
const parseSavedScheduleSelection = (rawValue: string): SavedScheduleSelection | null => {
    try {
        const value: unknown = JSON.parse(rawValue);
        if (typeof value !== "object" || value === null) return null;

        const selection = value as Record<string, unknown>;
        if (
            typeof selection.doctorId === "number"
            && Number.isInteger(selection.doctorId)
            && selection.doctorId > 0
            && typeof selection.date === "string"
            && /^\d{4}-\d{2}-\d{2}$/.test(selection.date)
            && typeof selection.scheduleId === "number"
            && Number.isInteger(selection.scheduleId)
            && selection.scheduleId > 0
            && typeof selection.timeSlotId === "number"
            && Number.isInteger(selection.timeSlotId)
            && selection.timeSlotId > 0
        ) {
            return {
                doctorId: selection.doctorId,
                date: selection.date,
                scheduleId: selection.scheduleId,
                timeSlotId: selection.timeSlotId,
                startTime: typeof selection.startTime === "string" ? selection.startTime : undefined,
                endTime: typeof selection.endTime === "string" ? selection.endTime : undefined,
                reason: typeof selection.reason === "string" ? selection.reason : "",
                note: typeof selection.note === "string" ? selection.note : "",
            };
        }
    } catch {
        return null;
    }

    return null;
};

// Đọc lựa chọn từ localStorage và xóa bản lưu hỏng để lần mở sau không thử khôi phục lại.
const readSavedScheduleSelection = (): SavedScheduleSelection | null => {
    const rawValue = window.localStorage.getItem(SCHEDULE_STORAGE_KEY);
    if (rawValue === null) return null;

    const selection = parseSavedScheduleSelection(rawValue);
    if (selection) return selection;

    window.localStorage.removeItem(SCHEDULE_STORAGE_KEY);
    return null;
};

// Khởi tạo trang đặt lịch, giữ state của ngày/slot đang chọn và nối các thao tác UI.
// Phần gọi dữ liệu được tách sang scheduleService để có thể thay mock bằng fetch.
export const InitializeSchedule = async (elements: ScheduleElements): Promise<void> => {
    const doctor = getDoctorState();
    const queryDoctorId = Number(new URLSearchParams(window.location.search).get("doctorId"));
    const doctorId = Number.isInteger(queryDoctorId) && queryDoctorId > 0 ? queryDoctorId : doctor?.id ?? 0;
    const today = getTodayInVietnam();
    const maxDate = toDateText(addMonthsClamped(toDate(today), MAX_MONTHS));

    let selectedDate = today;
    let selectedSlotId: number | null = null;
    let showMonth = new Date(toDate(today).getFullYear(), toDate(today).getMonth(), 1);
    let savedSelection = readSavedScheduleSelection();
    let reason = savedSelection?.reason ?? "";
    let note = savedSelection?.note ?? "";
    let restoreNotice: string | null = null;
    let workingDays: ScheduleDate[] = [];
    let slots: Slot[] = [];
    let requestNumber = 0;

    elements.reasonInput.value = reason;
    elements.noteInput.value = note;

    // Tìm ngày làm việc còn chỗ gần nhất sau ngày hiện tại trong khoảng lịch cho phép.
    const findNextAvailableDate = (afterDate: string): string | null =>
        workingDays
            .filter((day) =>
                day.date > afterDate
                && day.date <= maxDate
                && day.status === "AVAILABLE"
                && day.scheduleId !== null,
            )
            .sort((first, second) => first.date.localeCompare(second.date))[0]?.date ?? null;

    // Cập nhật thông báo loading, lỗi hoặc trạng thái rỗng.
    const setStatus = (message: string, isError = false): void => {
        elements.status.textContent = message;
        elements.status.hidden = message === "";
        elements.status.classList.toggle("schedule-status--error", isError);
    };

    const updateNextButtonState = (): void => {
        const reasonMissing = reason.trim() === "";
        elements.nextButton.disabled = selectedSlotId === null || reasonMissing;
        if (selectedSlotId !== null && reasonMissing) {
            setStatus("Vui lòng nhập lý do khám.", true);
        } else if (elements.status.textContent === "Vui lòng nhập lý do khám.") {
            setStatus("");
        }
    };

    // Xóa cả lựa chọn trong bộ nhớ lẫn bản lưu khi ngày hoặc slot cũ không còn dùng được.
    const clearSavedSelection = (): void => {
        savedSelection = null;
        window.localStorage.removeItem(SCHEDULE_STORAGE_KEY);
    };

    // Chuyển state hiện tại sang component calendar để vẽ lại ngày/tháng.
    const drawCalendar = (): void => {
        renderCalendar(
            {
                days: elements.days,
                monthLabel: elements.monthLabel,
                previousMonth: elements.previousMonth,
                nextMonth: elements.nextMonth,
            },
            {
                today,
                maxDate,
                selectedDate,
                showMonth,
                workingDays,
                onSelectDate: (date, scheduleId) => {
                    if (date !== selectedDate) clearSavedSelection();
                    selectedDate = date;
                    drawCalendar();
                    void loadSchedule(scheduleId);
                },
            },
        );
    };

    // Bỏ trạng thái slot trên giao diện trước khi tải lại lịch.
    const clearSelection = (): void => {
        selectedSlotId = null;
        elements.nextButton.disabled = true;
    };

    // Lưu slot người dùng chọn để bước xác nhận sau có thể đọc lại.
    const onSelectSlot = (slot: Slot): void => {
        const workingDay = workingDays.find((day) => day.date === selectedDate);
        if (!workingDay || workingDay.scheduleId === null) {
            setStatus("Không tìm thấy lịch làm việc của ngày đã chọn.", true);
            return;
        }

        selectedSlotId = slot.timeSlotId;
        savedSelection = {
            doctorId,
            date: selectedDate,
            scheduleId: workingDay.scheduleId,
            timeSlotId: slot.timeSlotId,
            startTime: slot.startTime,
            endTime: slot.endTime,
            reason,
            note,
        };
        window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(savedSelection));
        setStatus("");
        updateNextButtonState();
        renderSlots(elements.slotGrid, slots, selectedSlotId, onSelectSlot);
    };

    // Tải slot cho ngày đang chọn, khôi phục slot đã lưu nếu còn trống và tự chuyển nếu ngày kín.
    const loadSchedule = async (requestedScheduleId?: number | null): Promise<void> => {
        const currentRequest = ++requestNumber;
        clearSelection();
        slots = [];
        renderSlots(elements.slotGrid, slots, selectedSlotId, () => undefined);
        elements.retryButton.hidden = true;
        const weekday = toDate(selectedDate).toLocaleDateString("vi-VN", { weekday: "long" });
        const prefix = selectedDate === today ? "Hôm nay · " : "";
        elements.dateLabel.textContent = `${prefix}${weekday}, ${formatDate(selectedDate)}`;
        setStatus("Đang tải khung giờ...");

        try {
            const workingDay = workingDays.find((day) => day.date === selectedDate);
            if (workingDay?.status === "FULL") {
                setStatus("Lịch khám ngày này đã kín");
                return;
            }
            if (!workingDay || workingDay.status === "OFF" || workingDay.scheduleId === null) {
                setStatus("Bác sĩ không có lịch trong ngày này");
                return;
            }
            const scheduleId = requestedScheduleId ?? workingDay.scheduleId;
            if (scheduleId !== workingDay.scheduleId) {
                setStatus("Không tìm thấy lịch làm việc của ngày đã chọn.", true);
                return;
            }

            const response = await getScheduleSlots(scheduleId);
            if (currentRequest !== requestNumber) return;
            slots = response.data.slots;
            renderSlots(elements.slotGrid, slots, selectedSlotId, onSelectSlot);
            if (slots.length === 0) {
                if (
                    savedSelection?.date === selectedDate
                    && savedSelection.scheduleId === scheduleId
                ) {
                    clearSavedSelection();
                    setStatus("Khung giờ đã chọn không còn khả dụng. Vui lòng chọn lại.");
                    return;
                }
                setStatus("Ngày này chưa có khung giờ khám.");
                return;
            }
            const allSlotsTaken = slots.every((slot) => !slot.isAvailable);
            if (allSlotsTaken) {
                if (
                    savedSelection?.date === selectedDate
                    && savedSelection.scheduleId === scheduleId
                ) {
                    clearSavedSelection();
                }
                workingDays = workingDays.map((day) =>
                    day.date === selectedDate ? { ...day, status: "FULL" } : day,
                );
                drawCalendar();
                const nextAvailableDate = findNextAvailableDate(selectedDate);
                if (nextAvailableDate) {
                    selectedDate = nextAvailableDate;
                    drawCalendar();
                    return loadSchedule();
                }
                setStatus("Lịch khám ngày này đã kín");
                return;
            }
            if (
                savedSelection?.doctorId === doctorId
                && savedSelection.date === selectedDate
                && savedSelection.scheduleId === scheduleId
            ) {
                const savedSlot = slots.find((slot) => slot.timeSlotId === savedSelection?.timeSlotId);
                if (!savedSlot?.isAvailable) {
                    clearSavedSelection();
                    setStatus("Khung giờ đã chọn không còn khả dụng. Vui lòng chọn lại.");
                    return;
                }

                selectedSlotId = savedSlot.timeSlotId;
                savedSelection = {
                    ...savedSelection,
                    startTime: savedSlot.startTime,
                    endTime: savedSlot.endTime,
                };
                window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(savedSelection));
                setStatus("");
                updateNextButtonState();
                renderSlots(elements.slotGrid, slots, selectedSlotId, onSelectSlot);
                return;
            }
            setStatus("");
        } catch (error) {
            if (currentRequest !== requestNumber) return;
            const notFound = error instanceof ScheduleApiError && error.status === 404;
            setStatus(notFound ? "Không tìm thấy lịch khám của ngày này." : "Không tải được lịch khám.", true);
            elements.retryButton.hidden = false;
        }
    };

    // Tải ngày làm việc, xác thực lựa chọn đã lưu rồi khôi phục ngày/tháng trước khi tải slot.
    const loadWorkingDays = async (): Promise<void> => {
        elements.calendarNote.textContent = "Đang tải ngày có lịch làm việc...";
        try {
            const response = await getWorkingDays(doctorId);
            workingDays = response.data;
            let scheduleIdToLoad: number | undefined;
            if (savedSelection) {
                const savedWorkingDay = workingDays.find((day) => day.date === savedSelection?.date);
                if (
                    savedSelection.doctorId === doctorId
                    && savedSelection.date >= today
                    && savedSelection.date <= maxDate
                    && savedWorkingDay?.status === "AVAILABLE"
                    && savedWorkingDay.scheduleId === savedSelection.scheduleId
                ) {
                    selectedDate = savedSelection.date;
                    showMonth = new Date(toDate(selectedDate).getFullYear(), toDate(selectedDate).getMonth(), 1);
                    scheduleIdToLoad = savedSelection.scheduleId;
                } else {
                    clearSavedSelection();
                    restoreNotice = "Lựa chọn trước không còn khả dụng. Vui lòng chọn lại.";
                }
            }
            if (!scheduleIdToLoad && workingDays.find((day) => day.date === today)?.status === "FULL") {
                selectedDate = findNextAvailableDate(today) ?? today;
            }
            console.log(workingDays);
            // Hàm này dùng để tìm này cuối cùng làm việc trong danh sách
            const lastAvailableDay = [...workingDays].reverse().find((day) => day.status === "AVAILABLE");

            elements.remaining.textContent = `Còn ${workingDays.filter((day) => day.status !== "OFF").length} ngày có lịch trong 3 tháng tới`;
            elements.calendarNote.textContent = lastAvailableDay
                ? `Chỉ chọn được từ hôm nay (${formatDate(today)}) đến ${formatDate(lastAvailableDay.date)}.`
                : "Hiện không có ngày nào còn lịch khám trong 3 tháng tới.";
            drawCalendar();
            await loadSchedule(scheduleIdToLoad);
            if (restoreNotice && elements.status.textContent === "") {
                setStatus(restoreNotice);
            }
        } catch (error) {
            const notFound = error instanceof ScheduleApiError && error.status === 404;
            elements.calendarNote.textContent = notFound ? "Không tìm thấy bác sĩ." : "Không tải được ngày làm việc.";
            setStatus(notFound ? "Không tìm thấy được bác sĩ." : "Không tải được lịch khám.", true);
            elements.retryButton.hidden = false;
        }
    };

    elements.doctorName.textContent = doctor?.id === doctorId ? `BS. ${doctor.fullName}` : "Bác sĩ";
    elements.avatar.textContent = doctor?.id === doctorId
        ? doctor.fullName.split(" ").slice(-2).map((word) => word.charAt(0)).join("")
        : "BS";
    elements.specialty.textContent = doctor?.id === doctorId ? doctor.specialty : "";
    const facilityName = doctor?.id === doctorId ? doctor.hospitalName : "";
    elements.facility.replaceChildren(
        new Option(facilityName || "Chưa có dữ liệu cơ sở khám", facilityName),
    );

    elements.previousMonth.addEventListener("click", () => {
        showMonth = new Date(showMonth.getFullYear(), showMonth.getMonth() - 1, 1);
        drawCalendar();
    });
    elements.nextMonth.addEventListener("click", () => {
        showMonth = new Date(showMonth.getFullYear(), showMonth.getMonth() + 1, 1);
        drawCalendar();
    });

    elements.retryButton.addEventListener("click", () => void loadWorkingDays());

    // Lưu lý do và ghi chú vào lựa chọn hiện tại để confirmation có thể đọc lại.
    elements.reasonInput.addEventListener("input", () => {
        reason = elements.reasonInput.value;
        if (savedSelection) {
            savedSelection = { ...savedSelection, reason };
            window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(savedSelection));
        }
        updateNextButtonState();
    });
    elements.noteInput.addEventListener("input", () => {
        note = elements.noteInput.value;
        if (!savedSelection) return;

        savedSelection = { ...savedSelection, note };
        window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(savedSelection));
    });
    elements.backButton.addEventListener("click", () => {
        const params = new URLSearchParams(window.location.search);
        const returnPage = Number(params.get("returnPage"));
        const doctorPage = Number.isInteger(returnPage) && returnPage > 0 ? returnPage : 1;
        const doctorUrl = new URL("doctor.html", window.location.href);
        doctorUrl.searchParams.set("page", String(doctorPage));
        doctorUrl.searchParams.set("doctorId", String(doctorId));
        window.location.href = doctorUrl.toString();
    });

    // bắt sự kiện ở nút chuyển trang
    elements.nextButton.addEventListener("click", () => {
        if (!reason.trim()) {
            setStatus("Vui lòng nhập lý do khám.", true);
            elements.reasonInput.focus();
            return;
        }
        if (selectedSlotId === null) {
            setStatus("Vui lòng chọn khung giờ khám.", true);
            return;
        }

        window.location.href = "/confirm.html";
    });

    drawCalendar();
    void loadWorkingDays();
};
