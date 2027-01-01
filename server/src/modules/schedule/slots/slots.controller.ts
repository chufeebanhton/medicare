import { parseScheduleIdQueryParam } from "./slots.schema.js";
import { listSlots } from "./slots.service.js";
import { HttpResponse } from "../../../routes/types/route.type.js";
import { SlotsResponse } from "./slots.types.js";

export async function slotsController(
  params: URLSearchParams,
): Promise<HttpResponse<SlotsResponse>> {
  const scheduleId = parseScheduleIdQueryParam(params);
  const data = await listSlots(scheduleId);

  const response: HttpResponse<SlotsResponse> = {
    statusCode: 200,
    message: "OK",
    data,
  };
  return response;
}
