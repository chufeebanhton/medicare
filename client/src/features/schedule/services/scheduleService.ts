import type { BaseResponse, Schedule, ScheduleDate } from "../types/schedule";
import { ScheduleApiError } from "../types/schedule";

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

// Lấy các khung giờ thật theo scheduleId từ GET /schedule/slots.
export const getScheduleSlots = async (
    scheduleId: number,
): Promise<BaseResponse<Schedule>> => {
    if (!Number.isInteger(scheduleId) || scheduleId < 1) {
        throw new ScheduleApiError(400, "scheduleId không hợp lệ.");
    }

    const response = await fetch(
        `/api/v1/schedule/slots?scheduleId=${encodeURIComponent(String(scheduleId))}`,
        { headers: { Accept: "application/json" } },
    );

    let body: BaseResponse<Schedule>;
    try {
        body = await response.json() as BaseResponse<Schedule>;
    } catch {
        throw new ScheduleApiError(response.status, "Server trả về dữ liệu khung giờ không hợp lệ.");
    }

    if (!body || typeof body !== "object") {
        throw new ScheduleApiError(response.status, "Server trả về dữ liệu khung giờ không hợp lệ.");
    }

    if (!response.ok) {
        throw new ScheduleApiError(response.status, body.message || "Không tải được khung giờ.");
    }

    if (
        !body.data
        || body.data.scheduleId !== scheduleId
        || !Array.isArray(body.data.slots)
    ) {
        throw new ScheduleApiError(response.status, "Response khung giờ không đúng định dạng.");
    }

    return body;
};
