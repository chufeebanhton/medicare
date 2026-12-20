import { IncomingMessage } from "http";
import type { AuthContext, HttpResponse, RouteParams } from "../../routes/types/route.type.js";
import { ApiError } from "../../shared/responseHepler/index.js";

import { check } from "./health.service.js";

interface HealthData {
    status: "ok";
    database: "connected";
}

export async function checkCtrl(
    _body: unknown,
    _req: IncomingMessage,
    params?: RouteParams,
    _authContext?: AuthContext,
): Promise<HttpResponse<HealthData>> {
    const health = await check(_body, _req, params, _authContext);
    if (health.status !== "ok") {
        throw new ApiError("SERVICE_UNAVAILABLE");
    }

    return {
        statusCode: 200,
        message: "Health check passed",
        data: health,
    };
}
