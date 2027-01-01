import { parseDoctorQueryNumber } from "../../doctors/doctors.schema.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

export function parseDoctorIdQueryParam(params: URLSearchParams): number {
  const doctorIdParam = params.get("doctorId");

  const doctorId: number | undefined = parseDoctorQueryNumber(
    doctorIdParam,
    1,
    Number.MAX_SAFE_INTEGER,
  );
  if (!doctorId) {
    throw new ApiError("INVALID_REQUEST");
  }

  return doctorId;
}
