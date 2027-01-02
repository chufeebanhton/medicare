import type { HttpResponse } from "../../routes/types/route.type.js";
import { queryValidate } from "./hospital.schema.js";
import { ApiError } from "../../shared/responseHepler/index.js";
import { hospitalService } from "./hospital.service.js";
import type { HospitalDbRow } from "./hospital.repo.js";

export async function hospitalController(
  value: string,
): Promise<HttpResponse<HospitalDbRow[]>> {
  if (!queryValidate(String(value))) throw new ApiError("BAD_REQUEST");

  const response = await hospitalService(value);
  const responseResult: HttpResponse<HospitalDbRow[]> = {
    statusCode: 200,
    message: `Danh sách các bệnh viện ` + (value ? `key : ${value}` : ""),
    data: response,
  };

  return responseResult;
}
