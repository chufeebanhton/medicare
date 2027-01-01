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
    let workingDays: ScheduleDate[] = [];
    let slots: Slot[] = [];
    let requestNumber = 0;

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
                    selectedDate = date;
                    drawCalendar();
                    void loadSchedule(scheduleId);
                },
            },
        );
    };

    // Bỏ slot cũ khi người dùng đổi ngày; không giữ lựa chọn đã hết hiệu lực.
    const clearSelection = (): void => {
        selectedSlotId = null;
        window.localStorage.removeItem(SCHEDULE_STORAGE_KEY);
        elements.nextButton.disabled = true;
    };

    // Lưu slot người dùng chọn để bước xác nhận sau có thể đọc lại.
    const onSelectSlot = (slot: Slot): void => {
        const workingDay = workingDays.find((day) => day.date === selectedDate);
        selectedSlotId = slot.timeSlotId;
        elements.nextButton.disabled = false;
        window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify({
            doctorId,
            date: selectedDate,
            scheduleId: workingDay?.scheduleId ?? null,
            timeSlotId: slot.timeSlotId,
        }));
        setStatus("");
        renderSlots(elements.slotGrid, slots, selectedSlotId, onSelectSlot);
    };

    // Tải slot cho ngày đang chọn; nếu người dùng bấm ngày thì dùng scheduleId từ calendar.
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
                setStatus("Ngày này chưa có khung giờ khám.");
                return;
            }
            const allSlotsTaken = slots.every((slot) => !slot.isAvailable);
            if (allSlotsTaken) {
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
            setStatus("");
        } catch (error) {
            if (currentRequest !== requestNumber) return;
            if (error instanceof ScheduleApiError && error.status === 401) {
                window.location.href = "login.html";
                return;
            }
            const notFound = error instanceof ScheduleApiError && error.status === 404;
            setStatus(notFound ? "Không tìm thấy lịch khám của ngày này." : "Không tải được lịch khám.", true);
            elements.retryButton.hidden = false;
        }
    };

    // Tải trạng thái các ngày từ API thật để vẽ lịch.
    const loadWorkingDays = async (): Promise<void> => {
        elements.calendarNote.textContent = "Đang tải ngày có lịch làm việc...";
        try {
            const response = await getWorkingDays(doctorId);
            workingDays = response.data;
            if (workingDays.find((day) => day.date === today)?.status === "FULL") {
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
            await loadSchedule();
        } catch (error) {
            if (error instanceof ScheduleApiError && error.status === 401) {
                window.location.href = "login.html";
                return;
            }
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
    elements.backButton.addEventListener("click", () => {
        const params = new URLSearchParams(window.location.search);
        const returnPage = Number(params.get("returnPage"));
        const doctorPage = Number.isInteger(returnPage) && returnPage > 0 ? returnPage : 1;
        const doctorUrl = new URL("doctor.html", window.location.href);
        doctorUrl.searchParams.set("page", String(doctorPage));
        doctorUrl.searchParams.set("doctorId", String(doctorId));
        window.location.href = doctorUrl.toString();
    });
    elements.nextButton.addEventListener("click", () => {
        setStatus("Đã lưu khung giờ, trang xác nhận bước 4 chưa được làm.");
    });

    drawCalendar();
    void loadWorkingDays();
};
