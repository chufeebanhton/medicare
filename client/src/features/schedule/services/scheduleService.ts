import { createMockSchedule, createMockWorkingDays } from "../data/mockScheduleData";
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

// Mock cho GET /schedule/workingdays?doctorId=...
// Khi backend sẵn sàng: thay phần tạo dữ liệu bằng fetch, kiểm tra response.ok,
// rồi trả body.data trong BaseResponse<ScheduleDate[]>.
export const getWorkingDays = async (
    doctorId: number,
    startDate: string,
    endDate: string,
): Promise<BaseResponse<ScheduleDate[]>> => {
    await simulateLatency();
    if (!Number.isInteger(doctorId) || doctorId < 1) {
        throw new ScheduleApiError(404, "Không tìm thấy bác sĩ.");
    }

    return makeResponse("Danh sách ngày làm việc", createMockWorkingDays(doctorId, startDate, endDate));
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
