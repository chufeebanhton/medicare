import type { HttpResponse } from "../../../routes/types/route.type.js";
import { parseMeQueryParam } from "./me.schema.js";
import type { MeResponseData } from "./me.types.js";
import { getMe } from "./me.service.js";

export async function meController(
  params: URLSearchParams,
  userId: number,
): Promise<HttpResponse<MeResponseData>> {
  const { fields } = parseMeQueryParam(params);

  return {
    statusCode: 200,
    message: "Thông tin người dùng",
    data: await getMe(userId, fields) // bước sau: await getMe(userId, fields)
  };
}