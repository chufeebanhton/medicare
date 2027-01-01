import { parseDoctorQueryNumber } from "../../doctors/doctors.schema.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

export function parseScheduleIdQueryParam(params: URLSearchParams): number {
  const scheduleIdParam = params.get("scheduleId");

  const scheduleId: number | undefined = parseDoctorQueryNumber(
    scheduleIdParam,
    1,
    Number.MAX_SAFE_INTEGER,
  );
  if (!scheduleId) {
    throw new ApiError("INVALID_REQUEST");
  }

  return scheduleId;
}
