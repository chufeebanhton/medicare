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
const startOfDay = (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const setMessage = (elements: ScheduleElements, message: string, isError = false): void => {
    elements.statusMessage.textContent = message;
    elements.statusMessage.classList.toggle("schedule-status--error", isError);
    elements.statusMessage
}
