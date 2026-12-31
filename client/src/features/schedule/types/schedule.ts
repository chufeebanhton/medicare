export type WorkingDayStatus = "AVAILABLE" | "FULL" | "OFF";

export interface Slot {
    timeSlotId: number;
    startTime: string;
    endTime: string;
    isAvailable: boolean;
}

export interface ScheduleDate {
    date: string;
    status: WorkingDayStatus;
    scheduleId: number | null;
}

export interface Schedule {
    scheduleId: number;
    workingDate: string;
    slots: Slot[];
}

export interface BaseResponse<T> {
    status: string;
    message: string;
    data: T;
    meta: { timestamp: string };
}

export interface StoredDoctor {
    id: number;
    fullName: string;
    specialty: string;
}

export class ScheduleApiError extends Error {
    constructor(readonly status: number, message = `Schedule API error ${status}`) {
        super(message);
        this.name = "ScheduleApiError";
    }
}
