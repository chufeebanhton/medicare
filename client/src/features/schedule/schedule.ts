import type { ScheduleElements } from "./scheduleElements";
import type { DoctorSchedule, Hospital, TimeSlot } from "./scheduleAPI";
import { getAvailableSlots, getDoctorById, getDoctorSchedules, getHospitals, ScheduleApiError } from "./scheduleAPI";

const BACK_PAGE = "doctor.html";
const NEXT_PAGE = "Confirm.html";
const STORAGE_KEY = "booking_schedule";
const DAYS_AHEAD = 92;
const WEEKDAYS = ["Chủ Nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
const MONTHS = ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"];

/** Dữ liệu tạm lưu giữa bước 3 và bước 4. Không phải một database model mới. */
export interface BookingScheduleDraft {
    doctor_id: number;
    schedule_id: number;
    time_slot_id: number;
    work_date: string;
    start_time: string;
    end_time: string;
    hospital_id: number;
    visit_type: "IN_PERSON";
    reason: string;
    note: string | null;
}

interface ScheduleState {
    viewYear: number;
    viewMonth: number;
    selectedDate: string | null;
    selectedSchedule: DoctorSchedule | null;
    selectedSlot: TimeSlot | null;
    schedules: DoctorSchedule[];
    slots: TimeSlot[];
    hospitals: Hospital[];
    loadingSlots: boolean;
    slotRequestId: number;
}

const pad = (value: number): string => String(value).padStart(2,"0");
const dateKey = (date: Date): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseDate = (value: string): Date => {
    const [year, month, day] = value.split ("-").map(Number);
    return new Date (year, month - 1, day);
}
const formatDate = (date: Date): string => `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
const formatLongDate = (date: Date): string => `${WEEKDAYS[date.getDay()]}, ${formatDate(date)}`;
const startOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const setMessage = (elements: ScheduleElements, message: string, isError = false): void => {
    elements.statusMessage.textContent = message;
    elements.statusMessage.classList.toggle("schedule-status--error", isError);
    elements.statusMessage.hidden = message.length === 0;
};

const getDoctorId = (): number | null => {
    const value = new URLSearchParams(window.location.search).get("doctorId");
    if (!value || !/^\d+$/.test(value)) return null;
    const id = Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : null;
};

const renderCalendar = (elements: ScheduleElements, state: ScheduleState, minDate: Date, maxDate: Date): void => {
    const { calendar } = elements;
    calendar.monthLabel.textContent = `${MONTHS[state.viewMonth]} năm ${state.viewYear}`;
    calendar.dayContainer.replaceChildren();

    const firstDay = new Date(state.viewYear, state.viewMonth, 1).getDay();
    const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();

    for (let blank = 0; blank < firstDay; blank +=1) {
        const empty = document.createElement("span");
        empty.className = "calendar__day calendar__day--empty";
        empty.setAttribute("aria-hidden", "true");
        calendar.dayContainer.append(empty);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
        const date = new Date(state.viewYear, state.viewMonth, day);
        const key = dateKey(date);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar__day";
        button.textContent = String(day);
        button.setAttribute("aria-label", formatLongDate(date));

        const hasWorkingSchedule = state.schedules.some(item => item.work_date === key && item.status === "WORKING");
        const isInRange = date >= minDate && date <= maxDate;
        button.disabled = !isInRange || !hasWorkingSchedule;
        if (button.disabled) button.classList.add("calendar__day--selected");
        if (state.selectedDate === key) {
            button.classList.add("calendar__day--selected");
            button.setAttribute("aria-pressed", "true");
        }

        button.addEventListener("click", () => {
            state.selectedDate = key;
            state.selectedSchedule = state.schedules.find(item => item.work_date === key && item.status === "WORKING") ?? null;
            state.selectedSlot = null;
            void loadSlots(elements, state);
            renderCalendar(elements, state, minDate, maxDate);
            updateNextButton(elements, state);
        });
        calendar.dayContainer.append(button);
    }

    const previousMonth = new Date(state.viewYear, state.viewMonth -1, 1);
    const nextMonth = new Date(state.viewYear, state.viewMonth + 1, 1);
    calendar.prevButton.disabled = previousMonth < new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    calendar.nextButton.disabled = nextMonth > new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
};

const renderSlots = (elements: ScheduleElements, state: ScheduleState): void => {
    elements.slotGrid.replaceChildren();

    if (state.loadingSlots) {
        elements.slotGrid.textContent = "Đang tải khung giờ...";
        return;
    }
    if (!state.selectedSchedule) {
        elements.slotGrid.textContent = "Ngày này  không có lịch làm việc";
        return;
    }
    if (state.slots.length === 0) {
        elements.slotGrid.textContent = "Ngày này không còn khung giờ khả dụng";
        return;
    }

    for (const slot of state.slots) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "slot";
        button.textContent = `${slot.start_time.slice(0,5)} - ${slot.end_time.slice(0,5)}`;
        button.setAttribute("aria-pressed", String(state.selectedSlot?.id === slot.id));

        if (state.selectedSlot?.id === slot.id) button.classList.add("slot--selected");
        button.addEventListener("click", () => {
            state.selectedSlot = slot;
            renderSlots(elements, state);
            updateNextButton(elements, state);
        });
        elements.slotGrid.append(button);
    }
};

const updateNextButton = (elements: ScheduleElements, state: ScheduleState): void => {
    elements.nextButton.disabled = !state.selectedDate
        || !state.selectedSchedule
        || !state.selectedSlot
        || !elements.facilitySelect.value
        || !elements.reasonInput.value.trim()
        || state.loadingSlots;
};

const loadSlots = async (elements: ScheduleElements, state: ScheduleState): Promise<void> => {
    // Mỗi lần chọn ngày sẽ có một request mới; bỏ qua response cũ nếu người dùng đổi ngày nhanh.
    const requestId = state.slotRequestId + 1;
    state.slotRequestId = requestId;
    state.slots = [];
    state.loadingSlots = true;
    elements.slotDateLabel.textContent = state.selectedDate
        ? formatLongDate(parseDate(state.selectedDate))
        : "Chọn ngày khám";
    renderSlots(elements, state);
    updateNextButton(elements, state);

    if (!state.selectedSchedule) {
        state.loadingSlots = false;
        renderSlots(elements, state);
        updateNextButton(elements, state);
        return;
    }

    try {
        const slots = await getAvailableSlots(state.selectedSchedule.id);
        if (requestId !== state.slotRequestId) return;
        // API chỉ trả slot khả dụng; riêng ngày hôm nay, ẩn thêm giờ đã trôi qua.
        const now = new Date();
        const currentTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
        state.slots = state.selectedDate === dateKey(now)
            ? slots.filter(slot => slot.start_time.slice(0,5) > currentTime)
            : slots;
    } catch (error) {
        if (requestId === state.slotRequestId) {
            setMessage(elements, error instanceof Error ? error.message: "Không thể tải khung giờ.", true);
        }
    } finally {
        if (requestId === state.slotRequestId) {
            state.loadingSlots = false;
            renderSlots(elements, state);
            updateNextButton(elements, state);
        }
    }
};

const renderHospitals = (elements: ScheduleElements, state: ScheduleState): void => {
    elements.facilitySelect.replaceChildren(new Option("Chọn cơ sở khám", ""));
    for (const hospital of state.hospitals) {
        elements.facilitySelect.add(new Option(`${hospital.name} – ${hospital.address}`, String(hospital.id)));
    }
};

const saveAndContinue = (elements: ScheduleElements, state: ScheduleState, doctorId: number): void => {
    if (!state.selectedDate || !state.selectedSchedule || !state.selectedSlot) return;
    const draft: BookingScheduleDraft = {
        doctor_id: doctorId,
        schedule_id: state.selectedSchedule.id,
        time_slot_id: state.selectedSlot.id,
        work_date: state.selectedDate,
        start_time: state.selectedSlot.start_time,
        end_time: state.selectedSlot.end_time,
        hospital_id: Number(elements.facilitySelect.value),
        visit_type: "IN_PERSON",
        reason: elements.reasonInput.value.trim(),
        note: elements.noteInput.value.trim() || null,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    window.location.href = NEXT_PAGE;
};

export const initializeSchedule = async (elements: ScheduleElements): Promise<void> => {
    const doctorId = getDoctorId();
    if (!doctorId) {
        elements.doctorName.textContent = "Chưa xác định bác sĩ";
        setMessage(elements, "Không tìm thấy doctorId. Vui lòng quay lại trang chọn bác sĩ và mở lịch bằng đường dẫn có ?doctorId=ID.", true);
        elements.nextButton.disabled = true;
        return;
    }

    elements.doctorName.textContent = `Bác Sĩ #${doctorId}`;
    elements.visitTypeSelect.replaceChildren(new Option("Khám trực tiếp", "IN_PERSON"));
    elements.visitTypeSelect.value = "IN_PERSON"
    elements.calendar.note.textContent = "Chỉ hiển thị ngày có lịch WORKING trong 92 ngày tới.";

    const today = startOfDay(new Date());
    const maxDate = addDays(today, DAYS_AHEAD);
    const state: ScheduleState = {
        viewYear: today.getFullYear(),
        viewMonth: today.getMonth(),
        selectedDate: null,
        selectedSchedule: null,
        selectedSlot: null,
        schedules: [],
        slots: [],
        hospitals:[],
        loadingSlots: false,
        slotRequestId: 0,
    };

    elements.slotDateLabel.textContent = "Chon ngày khám";
    elements.slotGrid.textContent = "Chọn ngày có lịch làm việc để xem khung giờ";
    setMessage(elements, "Đang tải lịch làm việc và cơ sở khám...");

    elements.calendar.prevButton.addEventListener("click", () => {
        const date = new Date(state.viewYear, state.viewMonth -1, 1);
        state.viewYear = date.getFullYear();
        state.viewMonth = date.getMonth();
        renderCalendar(elements, state, today, maxDate);
    });
    elements.calendar.nextButton.addEventListener("click", () => {
        const date = new Date(state.viewYear, state.viewMonth +1, 1);
        state.viewYear = date.getFullYear();
        state.viewMonth = date.getMonth();
        renderCalendar(elements, state, today, maxDate);
    });
    elements.facilitySelect.addEventListener("change", () => updateNextButton(elements, state));
    elements.reasonInput.addEventListener("input", () => updateNextButton(elements, state));
    elements.backButton.addEventListener("click", () => { window.location.href = BACK_PAGE; });
    elements.nextButton.addEventListener("click", () => saveAndContinue(elements, state, doctorId)); 
    
    try {
        const [doctor, schedules, hospitals] = await Promise.all([
            getDoctorById(doctorId),
            getDoctorSchedules(doctorId, dateKey(today), dateKey(maxDate)),
            getHospitals(),
        ]);
        if (doctor.status !== "ACTIVE") {
            setMessage(elements, "Bác sĩ hiện tại không hoạt động và không thể nhận lịch khám", true);
            elements.nextButton.disabled = true;
            return;
        }
        state.schedules = schedules.filter(item => item.doctor_id === doctorId);
        state.hospitals = hospitals;
        renderHospitals(elements, state);
        const requestedDate = new URLSearchParams(window.location.search).get("date");
        const requestedSchedule = requestedDate
            ? state.schedules.find(item => item.work_date === requestedDate && item.status === "WORKING")
            : undefined;
        const firstWorkingSchedule = state.schedules
            .filter(item => item.status === "WORKING" && item.work_date >= dateKey(today) && item.work_date <= dateKey(maxDate))
            .sort((a, b) => a.work_date.localeCompare(b.work_date))[0];
        const initialSchedule = requestedSchedule ?? firstWorkingSchedule;

        if (initialSchedule) {
            state.selectedDate = initialSchedule.work_date;
            state.selectedSchedule = initialSchedule;
            const initialDate = parseDate(initialSchedule.work_date);
            state.viewYear = initialDate.getFullYear();
            state.viewMonth = initialDate.getMonth();
        }
        renderCalendar(elements, state, today, maxDate);
        setMessage(elements, "");
        await loadSlots(elements, state);
    } catch (error) {
        const message = error instanceof ScheduleApiError
            ? error.message
            : "Không thể tải lịch làm việc hoặc danh sách cơ sở khám.";
        setMessage(elements, message, true);
    }
    updateNextButton(elements, state);
};
