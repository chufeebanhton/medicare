import type { HttpResponse } from "../../routes/types/route.type.js";
import { listSpecialties } from "./specialties.service.js";
import type { SpecialtyResponse } from "./specialties.types.js";

/**
 * Được gọi bởi: specialties.route
 * Gọi: listSpecialties
 *
 * Xử lý GET /api/v1/specialties và đóng gói dữ liệu theo chuẩn HttpResponse.
 * @returns HttpResponse chứa mảng SpecialtyResponse[]
 */
export async function listSpecialtiesCtrl(): Promise<
  HttpResponse<SpecialtyResponse[]>
> {
  const specialties = await listSpecialties();

  return {
    statusCode: 200,
    message: "Danh sách các chuyên khoa cùng tổng số bác sĩ tương ứng",
    data: specialties,
  };
}