import type { Doctor } from "../apis/doctorAPI";

export interface DoctorPageState {
    doctors: Doctor[];
    selectedDoctorId: number | null;
    page: number;
    total: number;
    name: string;
    hospitalId: number | null;
    specialtyId: number | null;
}

export const createDoctorPageState = (
    page: number,
    name = "",
    hospitalId: number | null = null,
    specialtyId: number | null = null,
): DoctorPageState => ({
    doctors: [],
    selectedDoctorId: null,
    page,
    total: 0,
    name,
    hospitalId,
    specialtyId,
});
