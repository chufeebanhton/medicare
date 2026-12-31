import { HttpResponse } from "../../../routes/types/route.type.js";
import { workingDate } from "./wd.types.js";

export async function wdController(
): Promise<HttpResponse<{}>> {

  const responseResult: HttpResponse<workingDate> = {
    statusCode: 200,
    message: "Danh sách bác sĩ",
    data: {
        "date": "2026-12-31",
        "status": "AVAILABLE",
        "scheduleId": 101
    },
  };

  return responseResult;
}
