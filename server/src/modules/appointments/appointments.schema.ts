import {
  type AppointmentBody,
  type VisitType,
  VISIT_TYPE,
  ALLOWED_PROPERTIES,
} from "./appointments.types.js";
import { ApiError } from "../../shared/responseHepler/index.js";

export function parseAppointmentBody(body: unknown): AppointmentBody {
  if (body === null) {
    throw new ApiError("INVALID_REQUEST");
  }
  if (typeof body !== "object") {
    throw new ApiError("INVALID_REQUEST");
  }

  const keys = Object.keys(body);
  if (keys.some((k) => !ALLOWED_PROPERTIES.includes(k))) {
    throw new ApiError("INVALID_REQUEST");
  }

  const timeSlotId = "timeSlotId" in body ? body.timeSlotId : undefined;
  const visitType = ("visitType" in body ? body.visitType : undefined) as
    | VisitType
    | undefined;
  const reason = "reason" in body ? body.reason : undefined;
  const note = "note" in body ? body.note : undefined;
  if (!timeSlotId || !visitType || !reason) {
    throw new ApiError("INVALID_REQUEST");
  }

  if (
    typeof timeSlotId !== "number" ||
    !VISIT_TYPE.includes(visitType as VisitType) ||
    typeof reason !== "string"
  ) {
    throw new ApiError("INVALID_REQUEST");
  }

  if (!Number.isSafeInteger(timeSlotId) || timeSlotId < 1) {
    throw new ApiError("INVALID_REQUEST");
  }

  const trimReason = reason.trim();
  if (trimReason.length < 1 || trimReason.length > 255) {
    throw new ApiError("INVALID_REQUEST");
  }

  let parsedBody: AppointmentBody = {
    timeSlotId,
    visitType,
    reason: trimReason,
  };

  if (note !== undefined) {
    if (typeof note !== "string" && note !== null) {
      throw new ApiError("INVALID_REQUEST");
    }
    const trimNote = note === null ? null : note.trim();
    parsedBody = { ...parsedBody, note: trimNote };
  }

  return parsedBody;
}
