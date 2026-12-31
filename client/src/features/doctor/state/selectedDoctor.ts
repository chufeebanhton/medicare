import type { Doctor } from "../apis/doctorAPI";

const SELECTED_DOCTOR_KEY = "selected_doctor";

export const getSelectedDoctor = (): Doctor | null => {
    try {
        const value: unknown = JSON.parse(window.localStorage.getItem(SELECTED_DOCTOR_KEY) ?? "null");
        if (!value || typeof value !== "object") return null;

        const doctor = value as Partial<Doctor>;
        if (typeof doctor.id !== "number" || typeof doctor.fullName !== "string") return null;
        return doctor as Doctor;
    } catch {
        return null;
    }
};

export const saveSelectedDoctor = (doctor: Doctor): void => {
    window.localStorage.setItem(SELECTED_DOCTOR_KEY, JSON.stringify(doctor));
};
