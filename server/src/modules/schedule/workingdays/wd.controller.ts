import type { HttpResponse } from "../../../routes/types/route.type.js";
import { queryValidate } from "./wd.schema.js";
import { ApiError } from "../../../shared/responseHepler/index.js";
import { wdService } from "./wd.service.js";
import type { WorkingDateRow } from "./wd.repo.js";

export async function wdController(
  doctorId: number,
): Promise<HttpResponse<WorkingDateRow[]>> {
  if (!queryValidate(String(doctorId))) throw new ApiError("BAD_REQUEST");

  const response = await wdService(doctorId);
  const responseResult: HttpResponse<WorkingDateRow[]> = {
    statusCode: 200,
    message: "Danh sách ngày làm việc của bác sĩ",
    data: response,
  };

  return responseResult;
}
