import { createMockSchedule } from "../data/mockScheduleData";
import type { BaseResponse, Schedule, ScheduleDate } from "../types/schedule";
import { ScheduleApiError } from "../types/schedule";

const makeResponse = <T>(message: string, data: T): BaseResponse<T> => ({
    status: "success",
    message,
    data,
    meta: { timestamp: new Date().toISOString() },
});

const simulateLatency = (): Promise<void> =>
    new Promise((resolve) => window.setTimeout(resolve, 180));

// Lấy ngày làm việc thật từ backend; API trả BaseResponse với data là mảng ScheduleDate.
export const getWorkingDays = async (
    doctorId: number,
): Promise<BaseResponse<ScheduleDate[]>> => {
    if (!Number.isInteger(doctorId) || doctorId < 1) {
        throw new ScheduleApiError(400, "doctorId không hợp lệ.");
    }

    const response = await fetch(
        `/api/v1/schedule/workingdays?doctorId=${encodeURIComponent(String(doctorId))}`,
        { headers: { Accept: "application/json" } },
    );

    let body: BaseResponse<ScheduleDate[]> & { error?: { code?: string } };
    try {
        body = await response.json() as BaseResponse<ScheduleDate[]> & { error?: { code?: string } };
    } catch {
        throw new ScheduleApiError(response.status, "Server trả về dữ liệu không hợp lệ.");
    }

    if (!response.ok) {
        throw new ScheduleApiError(response.status, body.message || "Không tải được ngày làm việc.");
    }

    if (!Array.isArray(body.data)) {
        throw new ScheduleApiError(response.status, "Response ngày làm việc không đúng định dạng.");
    }

    return body;
};

// Mock cho GET /schedule/slots?doctorId=...&scheduleId=...
// Khi backend sẵn sàng: thay phần tạo dữ liệu bằng fetch và giữ kiểu trả về
// BaseResponse<Schedule> để component/index không phụ thuộc cách lấy dữ liệu.
export const getScheduleSlots = async (
    doctorId: number,
    scheduleId: number,
    workingDays: ScheduleDate[],
): Promise<BaseResponse<Schedule>> => {
    await simulateLatency();
    const day = workingDays.find((item) => item.scheduleId === scheduleId);
    if (!Number.isInteger(doctorId) || doctorId < 1 || !day || day.status === "OFF") {
        throw new ScheduleApiError(404, "Không tìm thấy ngày làm việc của bác sĩ.");
    }

    if (new URLSearchParams(window.location.search).has("error")) {
        throw new ScheduleApiError(500, "Không tải được khung giờ.");
    }

    return makeResponse("Lịch khám trong ngày", createMockSchedule(scheduleId, day.date, day.status));
};
