import { findDoctors } from "./doctors.repo.js";
import type { DoctorQueryParam, DoctorsList } from "./doctors.types.js";

export async function listDoctors(
  params: DoctorQueryParam,
): Promise<DoctorsList> {
  const result = await findDoctors(params);

  return result;
}
