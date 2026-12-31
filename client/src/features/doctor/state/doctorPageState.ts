import type { Doctor } from "../apis/doctorAPI";

export interface DoctorPageState {
    doctors: Doctor[];
    selectedDoctorId: number | null;
    page: number;
    total: number;
    name: string;
}

export const createDoctorPageState = (page: number, name = ""): DoctorPageState => ({
    doctors: [],
    selectedDoctorId: null,
    page,
    total: 0,
    name,
});
