import type { Schedule, Slot, WorkingDayStatus } from "../types/schedule";

const mockTimes: [string, string, boolean][] = [
    ["08:00", "08:30", true],
    ["08:30", "09:00", false],
    ["09:00", "09:30", true],
    ["09:30", "10:00", true],
    ["14:00", "14:30", false],
    ["14:30", "15:00", true],
];

export const createMockSchedule = (
    scheduleId: number,
    workingDate: string,
    status: WorkingDayStatus,
): Schedule => ({
    scheduleId,
    workingDate,
    slots: mockTimes.map(([startTime, endTime, isAvailable], index): Slot => ({
        timeSlotId: scheduleId * 10 + index + 1,
        startTime,
        endTime,
        isAvailable: status === "FULL" ? false : isAvailable,
    })),
});
