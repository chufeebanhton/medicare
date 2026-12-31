export interface SpecialtyRow{
    id: number | bigint | string;
    name: string;
    total_doctor: number | bigint| string
}

export interface SpecialtyResponse{
    id: number;
    specialtyName: string;
    totalDoctor: number;
}