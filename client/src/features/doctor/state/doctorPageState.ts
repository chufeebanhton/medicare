import type { Doctor } from "../apis/doctorAPI";

export interface DoctorPageState {
    doctors: Doctor[];
    selectedDoctorId: number | null;
    page: number;
    total: number;
}

export const createDoctorPageState = (page: number): DoctorPageState => ({
    doctors: [],
    selectedDoctorId: null,
    page,
    total: 0,
});
