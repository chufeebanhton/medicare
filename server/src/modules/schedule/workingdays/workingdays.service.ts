import { doesDoctorExists, findWorkingDays } from "./workingdays.repo.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

export async function getWorkingDays(doctorId: number) {
  const isExists = await doesDoctorExists(doctorId);

  if (!isExists) {
    throw new ApiError("DOCTOR_NOT_FOUND");
  }

  const workingDays = await findWorkingDays(doctorId);

  return workingDays;
}
