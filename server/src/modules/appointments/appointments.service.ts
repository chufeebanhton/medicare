import {
  findPatientById,
  findBookableSlot,
  findBookedAppointment,
  insertIntoAppointment,
} from "./appointments.repo.js";
import {
  AppointmentInsertParam,
  AppointmentBody,
  AppointmentResponse,
  Patient,
  Doctor,
  Slot,
  Hospital,
} from "./appointments.types.js";
import { ApiError } from "../../shared/responseHepler/index.js";

export async function createAppointment(
  userId: number,
  params: AppointmentBody,
): Promise<AppointmentResponse> {
  const patientArr = await findPatientById(userId);
  if (patientArr.length !== 1) {
    throw new ApiError("PATIENT_NOT_FOUND");
  }

  const slotArr = await findBookableSlot(params.timeSlotId);
  if (slotArr.length !== 1) {
    throw new ApiError("SLOTS_NOT_FOUND");
  }

  let insertParams: AppointmentInsertParam = {
    patientId: patientArr[0].patientId,
    hospitalId: slotArr[0].hospitalId,
    timeSlotId: params.timeSlotId,
    visitType: params.visitType,
    reason: params.reason,
    fee: slotArr[0].fee,
  };

  if (params.note !== undefined) {
    insertParams = {
      ...insertParams,
      note: params.note,
    };
  }

  const appointmentId = await insertIntoAppointment(insertParams);

  const data = await findBookedAppointment(appointmentId);

  const patient: Patient = {
    fullName: data[0].patientName,
    phone: data[0].phone,
    email: data[0].email,
    dateOfBirth: data[0].dateOfBirth,
    gender: data[0].gender,
  };

  const doctor: Doctor = {
    doctorId: data[0].doctorId,
    fullName: data[0].doctorName,
    degree: data[0].degree,
    specialty: data[0].specialty,
  };

  const hospital: Hospital = {
    hospitalId: data[0].hospitalId,
    name: data[0].hospitalName,
    address: data[0].hospitalAddress,
  };

  const slot: Slot = {
    timeSlotId: data[0].timeSlotId,
    date: data[0].date,
    startTime: data[0].startTime,
    endTime: data[0].endTime,
  };

  let result: AppointmentResponse = {
    appointmentId,
    status: data[0].status,
    patient,
    doctor,
    slot,
    hospital,
    visitType: data[0].visitType,
    reason: data[0].reason,
    consultationFee: data[0].consultationFee,
  };

  if (data[0].note !== undefined) {
    result = {
      ...result,
      note: data[0].note,
    };
  }

  return result;
}
