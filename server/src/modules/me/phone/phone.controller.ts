import type { HttpResponse } from "../../../routes/types/route.type.js";
import type { MeResponseData } from "./phone.types.js";
import { getPhone } from "./phone.service.js";

export async function phoneController(
  userId: number,
): Promise<HttpResponse<MeResponseData>> {

  return {
    statusCode: 200,
    message: "Thông tin người dùng",
    data: await getPhone(userId) // bước sau: await getMe(userId, fields)
  };
}