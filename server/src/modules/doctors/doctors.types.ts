export type DoctorSort = "default" | "price_asc" | "price_desc";

export interface DoctorQueryParam {
  page: number;
  limit: number;
  name: string | undefined;
  specialtyId: number | undefined;
  hospitalId: number | undefined;
  sort: DoctorSort;
}

export interface DoctorDataRow {
  id: number;
  fullName: string;
  degree: string;
  practicingSince: number;
  specialty: string;
  consultationFee: number;
  hospitalName: string;
  nearestSlot: string | null;
}

export interface DoctorsList {
  doctors: DoctorDataRow[];
  total: number;
}
