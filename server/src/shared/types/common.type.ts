import type { ErrorCode } from "../errors/error.codes.js";

export type Gender = "MALE" | "FEMALE" | "OTHER";

export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "REJECTED";

export type NotificationStatus = "PENDING" | "SENT" | "FAILED";

export type NotificationType =
  | "APPOINTMENT_CONFIRMED"
  | "APPOINTMENT_CANCELLED"
  | "DOCTOR_RESCHEDULED";

export type NotificationChannel = "IN_APP";

export type DoctorStatus = "ACTIVE" | "INACTIVE";

export interface ApiError {
  code: ErrorCode;
  message: string;
}

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface PatientResponse {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  dob: string;
  gender: Gender;
  createdAt: string;
}