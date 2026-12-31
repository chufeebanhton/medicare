import { renderCalendar } from "./components/calendar";
import { renderSlots } from "./components/slots";
import { MOCK_FACILITY_NAME } from "./data/mockScheduleData";
import { getScheduleSlots, getWorkingDays } from "./services/scheduleService";
import type { ScheduleDate, Slot, StoredDoctor } from "./types/schedule";
import { ScheduleApiError } from "./types/schedule";
import { addMonthsClamped, formatDate, getTodayInVietnam, toDate, toDateText } from "./utils/scheduleDate";
import type { ScheduleElements } from "./scheduleElement";

const SCHEDULE_STORAGE_KEY = "selected_schedule";
const DOCTOR_STORAGE_KEY = "selected_doctor";
const MAX_MONTHS = 3;

// Đọc bác sĩ đã chọn ở bước trước. Khi đổi API, phần này có thể chuyển sang
// nhận thông tin bác sĩ từ response/API state thay vì localStorage.
const getStoredDoctor = (): StoredDoctor | null => {
    try {
        const value: unknown = JSON.parse(window.localStorage.getItem(DOCTOR_STORAGE_KEY) ?? "null");
        if (!value || typeof value !== "object") return null;
        const doctor = value as Partial<StoredDoctor>;
        if (typeof doctor.id !== "number" || typeof doctor.fullName !== "string") return null;
        return { id: doctor.id, fullName: doctor.fullName, specialty: doctor.specialty ?? "" };
    } catch {
        return null;
    }
};

// Khởi tạo trang đặt lịch, giữ state của ngày/slot đang chọn và nối các thao tác UI.
// Phần gọi dữ liệu được tách sang scheduleService để có thể thay mock bằng fetch.
export const InitializeSchedule = (elements: ScheduleElements): void => {
    const doctor = getStoredDoctor();
    const queryDoctorId = Number(new URLSearchParams(window.location.search).get("doctorId"));
    const doctorId = Number.isInteger(queryDoctorId) && queryDoctorId > 0 ? queryDoctorId : doctor?.id ?? 0;
    const today = getTodayInVietnam();
    const startDate = toDateText(toDate(today));
    const maxDate = toDateText(addMonthsClamped(toDate(today), MAX_MONTHS));

    let selectedDate = today;
    let selectedSlotId: number | null = null;
    let showMonth = new Date(toDate(today).getFullYear(), toDate(today).getMonth(), 1);
    let workingDays: ScheduleDate[] = [];
    let slots: Slot[] = [];
    let requestNumber = 0;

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
                onSelectDate: (date) => {
                    selectedDate = date;
                    drawCalendar();
                    void loadSchedule();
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

    // Tải slot cho ngày đang chọn. Hiện service trả mock response theo schema
    // /schedule/slots; khi có backend, chỉ cần thay implementation trong service.
    const loadSchedule = async (): Promise<void> => {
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
            if (!workingDay || workingDay.status === "OFF" || workingDay.scheduleId === null) {
                setStatus("Bác sĩ không có lịch trong ngày này");
                return;
            }

            const response = await getScheduleSlots(doctorId, workingDay.scheduleId, workingDays);
            if (currentRequest !== requestNumber) return;
            slots = response.data.slots;
            renderSlots(elements.slotGrid, slots, selectedSlotId, onSelectSlot);
            const allSlotsTaken = slots.every((slot) => !slot.isAvailable);
            setStatus(allSlotsTaken ? "Lịch khám ngày này đã kín" : "");
        } catch (error) {
            if (currentRequest !== requestNumber) return;
            const notFound = error instanceof ScheduleApiError && error.status === 404;
            setStatus(notFound ? "Không tìm thấy được bác sĩ." : "Không tải được lịch khám.", true);
            elements.retryButton.hidden = false;
        }
    };

    // Tải trạng thái các ngày trong khoảng 3 tháng để vẽ lịch.
    // Dữ liệu hiện là mock theo /schedule/workingdays; giữ nguyên response contract
    // khi thay bằng fetch để phần calendar không cần đổi.
    const loadWorkingDays = async (): Promise<void> => {
        elements.calendarNote.textContent = "Đang tải ngày có lịch làm việc...";
        try {
            const response = await getWorkingDays(doctorId, startDate, maxDate);
            workingDays = response.data;
            elements.remaining.textContent = `Còn ${workingDays.filter((day) => day.status !== "OFF").length} ngày có lịch trong 3 tháng tới`;
            elements.calendarNote.textContent = `Chỉ chọn được từ hôm nay (${formatDate(today)}) đến ${formatDate(maxDate)}.`;
            drawCalendar();
            await loadSchedule();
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
    elements.facility.replaceChildren(new Option(MOCK_FACILITY_NAME, MOCK_FACILITY_NAME));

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
        window.location.href = "doctor.html";
    });
    elements.nextButton.addEventListener("click", () => {
        setStatus("Đã lưu khung giờ, trang xác nhận bước 4 chưa được làm.");
    });

    drawCalendar();
    void loadWorkingDays();
};
