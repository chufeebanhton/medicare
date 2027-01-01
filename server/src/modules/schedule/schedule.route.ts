import { RouteDefinition } from "../../routes/types/route.type.js";
import { createWorkingDaysRouter } from "./workingdays/index.js";

export function createScheduleRouter(): RouteDefinition[] {
  return [createWorkingDaysRouter()];
}
