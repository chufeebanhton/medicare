import { parseDoctorIdQueryParam } from "./workingdays.schema.js";
import { getWorkingDays } from "./workingdays.service.js";
import { HttpResponse } from "../../../routes/types/route.type.js";
import { WorkingDaysData } from "./workingdays.types.js";

export async function doctorWorkingDaysController(
  params: URLSearchParams,
): Promise<HttpResponse<WorkingDaysData[]>> {
  const doctorId = parseDoctorIdQueryParam(params);
  const data = await getWorkingDays(doctorId);

  const response: HttpResponse<WorkingDaysData[]> = {
    statusCode: 200,
    message: "OK",
    data,
  };
  return response;
}
