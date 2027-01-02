import type { RouteGroup } from "./types/route.type.js";
import { createHealthRoutes } from "../modules/health/health.route.js";
import {
  createSessionRouter,
  createLoginRouter,
} from "../modules/auth/index.js";
import { createSpecialtiesRoutes } from "../modules/specialties/index.js";
import { createDoctorsRouter } from "../modules/doctors/index.js";
import { createScheduleRouter } from "../modules/schedule/index.js";
import { createHpRouter } from "../modules/hospital/hospital.route.js";
import { createMeRouter } from "../modules/me/me/index.js";
import { createPhoneRouter } from "../modules/me/myPhone/phone.route.js";
import { meRouters } from "../modules/me/index.js";

const API_PREFIX = process.env.API_PREFIX ?? "/api/v1";

export function registerRoutes(): Map<string, RouteGroup> {
  const healthGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/health`,
    router: createHealthRoutes(),
  };

  const sessionGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/auth`,
    router: createSessionRouter(),
  };

  const loginGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/auth/login`,
    router: createLoginRouter(),
  };
  const specialtiesGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/specialties`,
    router: createSpecialtiesRoutes(),
  };

  const doctorsGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/doctors`,
    router: createDoctorsRouter(),
  };

  const scheduleGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/schedule`,
    router: createScheduleRouter()
  }

  const hospitalGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/hospitals`,
    router: createHpRouter()
  }  

  const meGroup: RouteGroup = {
    prefix: `${API_PREFIX.replace(/\/+$/, "")}/me`,
    router: meRouters()
  }

  return new Map([
    [healthGroup.prefix, healthGroup],
    [sessionGroup.prefix, sessionGroup],
    [loginGroup.prefix, loginGroup],
    [specialtiesGroup.prefix, specialtiesGroup],
    [doctorsGroup.prefix, doctorsGroup],
    [scheduleGroup.prefix, scheduleGroup],
    [hospitalGroup.prefix, hospitalGroup],
    [meGroup.prefix, meGroup]
  ]);
}
