export interface DoctorState {
    id: number;
    fullName: string;
    degree: string;
    practicingSince: number;
    specialty: string;
    hospitalName: string;
    consultationFee: number;
    nearestSlot: string;
}

const SELECTED_DOCTOR_KEY = "selected_doctor";

// Đọc object bác sĩ mà bước doctor đã lưu, chỉ lấy dữ liệu schedule đang cần.
export const getDoctorState = (storage: Storage = window.localStorage): DoctorState | null => {
    try {
        const value: unknown = JSON.parse(storage.getItem(SELECTED_DOCTOR_KEY) ?? "null");
        if (!value || typeof value !== "object") return null;

        const doctor = value as Partial<DoctorState>;
        if (typeof doctor.id !== "number" || typeof doctor.fullName !== "string") return null;

        return {
            id: doctor.id,
            fullName: doctor.fullName,
            degree: typeof doctor.degree === "string" ? doctor.degree : "",
            practicingSince: typeof doctor.practicingSince === "number" ? doctor.practicingSince : 0,
            specialty: typeof doctor.specialty === "string" ? doctor.specialty : "",
            hospitalName: typeof doctor.hospitalName === "string" ? doctor.hospitalName : "",
            consultationFee: typeof doctor.consultationFee === "number" ? doctor.consultationFee : 0,
            nearestSlot: typeof doctor.nearestSlot === "string" ? doctor.nearestSlot : "",
        };
    } catch {
        return null;
    }
};
