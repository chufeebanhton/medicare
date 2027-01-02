const SCHEDULE_STORAGE_KEY = "selected_schedule";

export interface SavedScheduleSelection {
    doctorId: number;
    date: string;
    scheduleId: number;
    timeSlotId: number;
    startTime?: string;
    endTime?: string;
    visitType?: string;
    reason: string;
    note: string;
}

// Đọc và kiểm tra lựa chọn đã lưu; vẫn chấp nhận bản cũ thiếu giờ hoặc hình thức khám.
const parseSelection = (rawValue: string): SavedScheduleSelection | null => {
    try {
        const value: unknown = JSON.parse(rawValue);
        if (typeof value !== "object" || value === null) return null;

        const selection = value as Record<string, unknown>;
        if (
            typeof selection.doctorId === "number"
            && Number.isInteger(selection.doctorId)
            && selection.doctorId > 0
            && typeof selection.date === "string"
            && /^\d{4}-\d{2}-\d{2}$/.test(selection.date)
            && typeof selection.scheduleId === "number"
            && Number.isInteger(selection.scheduleId)
            && selection.scheduleId > 0
            && typeof selection.timeSlotId === "number"
            && Number.isInteger(selection.timeSlotId)
            && selection.timeSlotId > 0
        ) {
            return {
                doctorId: selection.doctorId,
                date: selection.date,
                scheduleId: selection.scheduleId,
                timeSlotId: selection.timeSlotId,
                startTime: typeof selection.startTime === "string" ? selection.startTime : undefined,
                endTime: typeof selection.endTime === "string" ? selection.endTime : undefined,
                visitType: typeof selection.visitType === "string" ? selection.visitType : undefined,
                reason: typeof selection.reason === "string" ? selection.reason : "",
                note: typeof selection.note === "string" ? selection.note : "",
            };
        }
    } catch {
        return null;
    }

    return null;
};

// Đọc lựa chọn đã lưu; xóa JSON sai định dạng để lần mở sau không khôi phục lại dữ liệu hỏng.
export const readSavedScheduleSelection = (): SavedScheduleSelection | null => {
    const rawValue = window.localStorage.getItem(SCHEDULE_STORAGE_KEY);
    if (rawValue === null) return null;

    const selection = parseSelection(rawValue);
    if (selection) return selection;

    window.localStorage.removeItem(SCHEDULE_STORAGE_KEY);
    return null;
};

// Lưu bác sĩ, ngày, slot và nội dung form để trang confirmation có thể đọc lại.
export const saveScheduleSelection = (selection: SavedScheduleSelection): void => {
    window.localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(selection));
};

// Xóa lựa chọn đã lưu khi ngày hoặc slot không còn sử dụng được.
export const clearSavedScheduleSelection = (): void => {
    window.localStorage.removeItem(SCHEDULE_STORAGE_KEY);
};
