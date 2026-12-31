import { listDoctors } from "./doctors.service.js";
import { HttpResponse } from "../../routes/types/route.type.js";
import type {
  DoctorsList,
  DoctorQueryParam,
  DoctorDataRow,
} from "./doctors.types.js";
import { parseDoctorQueryParam } from "./doctors.schema.js";

export async function doctorsController(
  params: URLSearchParams,
): Promise<HttpResponse<DoctorDataRow[]>> {
  const queryParams: DoctorQueryParam = parseDoctorQueryParam(params);

  const result = await listDoctors(queryParams);

  const responseResult: HttpResponse<DoctorDataRow[]> = {
    statusCode: 200,
    message: "Danh sách bác sĩ",
    data: result.doctors,
    meta: {
      page: queryParams.page,
      limit: queryParams.limit,
      total: result.total,
    },
  };

  return responseResult;
}
