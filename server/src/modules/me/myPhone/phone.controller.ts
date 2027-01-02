import type { HttpResponse } from "../../../routes/types/route.type.js";
import type { MyPhoneData } from "./phone.types.js";
import { getMyPhone } from "./phone.service.js";

export async function myPhoneController(
  userId: number,
): Promise<HttpResponse<MyPhoneData>> {

  return {
    statusCode: 200,
    message: "****",
    data: await getMyPhone(userId)
  };
}