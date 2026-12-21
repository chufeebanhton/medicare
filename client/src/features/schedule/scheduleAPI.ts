//  * Các kiểu dữ liệu dùng ở Schedule API.
//  * Tên field giữ theo database specification (snake_case).
//  * Endpoint bên dưới mới là mapping PROPOSED trong tài liệu API, Backend chưa có route.

export interface DoctorSchedule {
    id: number;
    doctor_id: number;
    work_date: string;
    status: "WORKING" | "OFF";
}

export interface TimeSlot {
    id: number;
    schedule_id: number;
    start_time: string;
    end_time: string;
}

export interface Hospital {
    id: number;
    name: string;
    address: string;
}

export interface DoctorSummary {
    id: number;
    status: "ACTIVE" | "INACTIVE";
}

export class ScheduleApiError extends Error {
    constructor(message: string, readonly status?: number) {
        super(message);
        this.name = "ScheduleApiError";
    }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null;

async function getData<T>(url: string): Promise<T> {
    let response: Response;
    try {
        response = await fetch (url, {
            method:"GET",
            headers: {Accept: "application/json" },
            credentials: "include",
        });
    } catch {
        throw new ScheduleApiError("Không thể  kết nối tới máy chủ. Vui lòng thử lại.");
    }
    let payload: unknown;
    try {
        payload = await response.json();
    } catch {
        throw new ScheduleApiError("Máy chủ trả về dữ liệu không hợp lệ", response.status);
    }
    if (!response.ok) {
        const error = isRecord(payload) && isRecord(payload.error) ? payload.error : null;
        const message = error && typeof error.message === "string"
            ? error.message
            : "Không thể tạo dữ liệu lịch khám.";
        throw new ScheduleApiError (message, response.status);
    }

    // API chung trong tài liệu sử dụng { success, data }.
    if (!isRecord(payload)  || payload.success !== true || !("data" in payload)) {
        throw new ScheduleApiError("Cấu trúc phản hồi API không đúng hợp đồng.", response.status);
    }
    return payload.data as T;
}

// Lấy trạng thái bác sĩ để không mở luồng đặt lịch với lịch bác sĩ INACTIVE.
export const getDoctorById = (doctorId: number): Promise<DoctorSummary> =>
    getData<DoctorSummary>(`/api/v1/doctors/${doctorId}`);

// Lấy lịch làm việc của bác sĩ trong khoảng thời gian được yêu cầu
export const getDoctorSchedules = (
    doctorId: number,
    startDate: string,
    endDate: string,
): Promise<DoctorSchedule[]> => {
    const query = new URLSearchParams ({startDate, endDate});
    return getData<DoctorSchedule[]>(`/api/v1/doctors/${doctorId}/schedules?${query}`);
};

// Lấy các khung giờ còn khả dụng của một lịch việc
export const getAvailableSlots = (scheduleId: number): Promise<TimeSlot[]> =>
    getData<TimeSlot[]>(`/api/v1/schedules/${scheduleId}/available-slots`);

// Lấy danh sách cơ sở khám để chọn hospital_id cho Appointment.
export const getHospitals = (): Promise<Hospital[]> =>
    getData<Hospital[]>("/api/v1/hospitals");