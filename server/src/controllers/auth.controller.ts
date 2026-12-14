
import type { IncomingMessage, ServerResponse } from "node:http";

import { sendSuccess,sendError } from "../utils/response.js";

import {loginService, registerService} from "../services/auth.service.js"

export function loginController(
  req: IncomingMessage,
  res: ServerResponse
): void{
  let body = "";
  req.on("data", (chunk)=>{
    body += chunk.toString();
  });

  req.on("end", () => {
    try {
      const data = body ? JSON.parse(body) : {};
      const phone = typeof data.phone === "string" ? data.phone.trim() : "";
      const password = typeof data.password === "string" ? data.password : "";
      console.log(data);
      const result = loginService(phone, password);

      if (!result.success) {
        sendError(
          res,
          result.code,
          result.message,
          result.statusCode
        );
        return;
      }

      sendSuccess(
        res,
        result.patient,
        "Login successful"
      );
    } catch {
      sendError(
        res,
        "VALIDATION_ERROR",
        "Dữ liệu gửi lên phải đúng định dạng JSON",
        400
      );
    }
  });
}


export function registerController(
  req: IncomingMessage,
  res: ServerResponse
): void {
  let body = "";

  req.on("data", (chunk) => {
    body += chunk.toString();
  });

  req.on("end", () => {
    try {
      const data = body ? JSON.parse(body) : {};
      const fullName = typeof data.fullName === "string" ? data.fullName.trim() : "";
      const phone = typeof data.phone === "string" ? data.phone.trim() : "";
      const password = typeof data.password === "string" ? data.password : "";
      const dob = typeof data.dob === "string" ? data.dob.trim() : "";
      const gender =
        data.gender === "MALE" || data.gender === "FEMALE" || data.gender === "OTHER"
          ? data.gender
          : "OTHER";

      const result = registerService({
        fullName,
        phone,
        password,
        gender,
        dob
      });

      if (!result.success) {
        sendError(
          res,
          result.code,
          result.message,
          result.statusCode
        );
        return;
      }

      sendSuccess(
        res,
        result.patient,
        "Register successful",
        201
      );
    } catch {
      sendError(
        res,
        "VALIDATION_ERROR",
        "Dữ liệu gửi lên phải đúng định dạng JSON",
        400
      );
    }
  });
}




export function logoutController(
  req: IncomingMessage,
  res: ServerResponse
) {
  sendSuccess(
    res,
    {},
    "Logout successful"
  );
}