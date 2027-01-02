export interface AppointmentResponse {
  appointmentId: number;
  status: AppointmentStatus;
  patient: Patient;
  doctor: Doctor;
  slot: Slot;
  hospital: Hospital;
  visitType: VisitType;
  reason: string;
  note: string | null;
  consultationFee: number;
}

export interface AppointmentDataRow {
  appointmentId: number;
  status: AppointmentStatus;
  visitType: VisitType;
  reason: string;
  note: string | null;
  consultationFee: number;
  patientName: string;
  phone: string;
  email: string | null;
  dateOfBirth: string;
  gender: Gender;
  doctorId: number;
  doctorName: string;
  degree: string;
  specialty: string;
  timeSlotId: number;
  date: string;
  startTime: string;
  endTime: string;
  hospitalId: number;
  hospitalName: string;
  hospitalAddress: string;
}

export interface AppointmentBody {
  timeSlotId: number;
  visitType: VisitType;
  reason: string;
  note?: string | null;
}

export interface Patient {
  fullName: string;
  phone: string;
  email: string | null;
  dateOfBirth: string;
  gender: Gender;
}

export interface Doctor {
  doctorId: number;
  fullName: string;
  degree: string;
  specialty: string;
}

export interface Slot {
  timeSlotId: number;
  date: string;
  startTime: string;
  endTime: string;
}

export interface Hospital {
  hospitalId: number;
  name: string;
  address: string;
}

export interface AppointmentInsertParam {
  patientId: number;
  hospitalId: number;
  timeSlotId: number;
  visitType: VisitType;
  reason: string;
  note?: string | null;
  fee: number;
}

const APPOINTMENT_STATUS = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
  "REJECTED",
] as const;
type AppointmentStatus = (typeof APPOINTMENT_STATUS)[number];

const GENDER = ["MALE", "FEMALE", "OTHER"] as const;
type Gender = (typeof GENDER)[number];

export const VISIT_TYPE = ["IN_PERSON"] as const;
export type VisitType = (typeof VISIT_TYPE)[number];

export const ALLOWED_PROPERTIES = ["timeSlotId", "visitType", "reason", "note"];
