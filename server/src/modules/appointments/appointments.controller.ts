import type {
  AppointmentBody,
  AppointmentResponse,
  AppointmentInsertParam,
} from "./appointments.types.js";
import { parseAppointmentBody } from "./appointments.schema.js";
import { createAppointment } from "./appointments.service.js";
import { AuthContext } from "../../routes/types/route.type.js";
import { HttpResponse } from "../../routes/types/route.type.js";

export async function appointmentsController(
  body: unknown,
  authContext: AuthContext,
): Promise<HttpResponse<AppointmentResponse>> {
  const parsedBody = parseAppointmentBody(body);
  const userId = authContext.userId;

  const data = await createAppointment(userId, parsedBody);

  const response: HttpResponse<AppointmentResponse> = {
    statusCode: 201,
    message: "Đặt lịch khám thành công",
    data,
  };

  return response;
}
