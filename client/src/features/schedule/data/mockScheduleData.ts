import type { Schedule, ScheduleDate, Slot, WorkingDayStatus } from "../types/schedule";
import { toDate, toDateText } from "../utils/scheduleDate";

export const MOCK_FACILITY_NAME = "Phòng khám trung tâm - 123 Nguyễn Văn Linh";

const makeStatus = (date: Date, offset: number): WorkingDayStatus => {
    if (date.getDay() === 0) return "OFF";
    if (offset > 0 && offset % 6 === 0) return "FULL";
    return "AVAILABLE";
};

export const createMockWorkingDays = (
    doctorId: number,
    startDate: string,
    endDate: string,
): ScheduleDate[] => {
    const days: ScheduleDate[] = [];
    const date = toDate(startDate);
    const end = toDate(endDate);
    let offset = 0;

    while (date <= end) {
        const status = makeStatus(date, offset);
        days.push({
            date: toDateText(date),
            status,
            scheduleId: status === "OFF" ? null : doctorId * 1000 + offset + 1,
        });
        date.setDate(date.getDate() + 1);
        offset += 1;
    }

    return days;
};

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
