import type { RouteDefinition } from "../../routes/types/route.type.js";
import { listSpecialtiesCtrl } from "./specialties.controller.js";

/**
 * Pipeline: GET /api/v1/specialties (công khai, không đọc body)
 * Dispatcher -> specialties.route -> listSpecialtiesCtrl
 *  -> listSpecialties (specialties.service)
 *    -> findAllSpecialties (specialties.repo)
 * -> listSpecialtiesCtrl -> Dispatcher gửi response
 *
 * @returns Danh sách route của module specialties
 */
export function createSpecialtiesRoutes(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/",
      handler: () => listSpecialtiesCtrl(),
      authRequired: false,
    },
  ];
}
