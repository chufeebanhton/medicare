import { createMeRouter } from "./me/index.js";
import { createPhoneRouter } from "./myPhone/phone.route.js";
import { RouteDefinition } from "../../routes/types/route.type.js";

export function meRouters(): RouteDefinition[] {
    return [
        ...createMeRouter(),
        ...createPhoneRouter()
    ]
}