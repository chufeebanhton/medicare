import type { Doctor } from "../apis/doctorAPI";
import type { DoctorSort } from "../utils/doctorSort";

export interface DoctorPageState {
    doctors: Doctor[];
    selectedDoctorId: number | null;
    page: number;
    total: number;
    name: string;
    hospitalId: number | null;
    specialtyId: number | null;
    sort: DoctorSort;
}

export const createDoctorPageState = (
    page: number,
    name = "",
    hospitalId: number | null = null,
    specialtyId: number | null = null,
    sort: DoctorSort = "default",
): DoctorPageState => ({
    doctors: [],
    selectedDoctorId: null,
    page,
    total: 0,
    name,
    hospitalId,
    specialtyId,
    sort,
});
