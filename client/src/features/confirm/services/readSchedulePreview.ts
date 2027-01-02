import type { ConfirmPreview } from "../types/confirmPreview";

const EMPTY_VALUE = "—";

const readStoredObject = (
    storage: Pick<Storage, "getItem">,
    key: string,
): Record<string, unknown> | null => {
    const rawValue = storage.getItem(key);
    if (rawValue === null) return null;

    try {
        const value: unknown = JSON.parse(rawValue);
        if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
        return value as Record<string, unknown>;
    } catch {
        return null;
    }
};

const readString = (value: Record<string, unknown> | null, key: string): string | null => {
    const field = value?.[key];
    return typeof field === "string" && field.trim() !== "" ? field.trim() : null;
};

const formatDate = (value: string | null): string => {
    const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return EMPTY_VALUE;

    const [, yearText, monthText, dayText] = match;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const parsedDate = new Date(Date.UTC(year, month - 1, day));
    if (
        parsedDate.getUTCFullYear() !== year
        || parsedDate.getUTCMonth() !== month - 1
        || parsedDate.getUTCDate() !== day
    ) {
        return EMPTY_VALUE;
    }

    return `${dayText}/${monthText}/${yearText}`;
};

const formatVisitType = (value: string | null): string => {
    if (value === "IN_PERSON") return "Khám trực tiếp";
    return value ?? EMPTY_VALUE;
};

const formatFee = (value: unknown): string => {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return EMPTY_VALUE;
    return `${new Intl.NumberFormat("vi-VN").format(value)}đ / lượt`;
};

export const readSchedulePreview = (
    storage: Pick<Storage, "getItem"> = window.localStorage,
): ConfirmPreview => {
    const doctor = readStoredObject(storage, "selected_doctor");
    const schedule = readStoredObject(storage, "selected_schedule");
    const degree = readString(doctor, "degree");
    const fullName = readString(doctor, "fullName");
    const startTime = readString(schedule, "startTime");
    const endTime = readString(schedule, "endTime");
    const time = startTime && endTime ? `${startTime} - ${endTime}` : EMPTY_VALUE;

    return {
        doctor: fullName ? `${degree ? `${degree} ` : ""}${fullName}` : EMPTY_VALUE,
        specialty: readString(doctor, "specialty") ?? EMPTY_VALUE,
        date: formatDate(readString(schedule, "date")),
        time,
        facility: readString(doctor, "hospitalName") ?? EMPTY_VALUE,
        visitType: formatVisitType(readString(schedule, "visitType")),
        reason: readString(schedule, "reason") ?? EMPTY_VALUE,
        fee: formatFee(doctor?.consultationFee),
    };
};
