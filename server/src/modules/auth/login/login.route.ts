import { RouteDefinition } from "../../../routes/types/route.type.js";
import { loginController } from "./login.controller.js";

/**
 * Pipeline đăng nhập: POST /api/v1/auth/login
 * Dispatcher -> login.route -> loginController
 *  1. parseLoginBody      (login.schema)
 *  2. login               (login.service)
 *    2a. findByIdentifier  (login.repo)
 *    2b. verifyPassword    (password)
 *    2c. createSession     (session.services)
 * -> loginController -> Dispatcher gửi response
 *
 * * Nối login.controller
 * @returns các API của login router
 */
export function createLoginRouter(): RouteDefinition[] {
  return [
    {
      method: "POST",
      path: "/",
      handler: (body: unknown) => loginController(body),
      authRequired: false,
    },
  ];
}
