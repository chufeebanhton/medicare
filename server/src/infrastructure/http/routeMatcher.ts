import type {
    RouteDefinition,
    RouteGroup,
    RouteParams,
} from "../../routes/types/route.type.js";

interface RouteMatch {
    route: RouteDefinition;
    params: RouteParams;
    staticSegmentCount: number;
}

export function normalizePath(...parts: string[]): string {
    const path = parts
        .join("/")
        .replace(/\/+/g, "/");
    const normalized = `/${path.replace(/^\/+|\/+$/g, "")}`;

    return normalized === "/" ? "/" : normalized;
}

export function findRoute(
    routes: Map<string, RouteGroup>,
    method: string,
    path: string,
): { route: RouteDefinition; params: RouteParams } | undefined {
    let bestMatch: RouteMatch | undefined;

    for (const routeGroup of routes.values()) {
        for (const route of routeGroup.router) {
            if (route.method !== method) {
                continue;
            }

            const fullPath = normalizePath(routeGroup.prefix, route.path);
            const match = matchPath(fullPath, path);

            // Khi nhiều route khớp, route có nhiều segment cố định hơn được ưu tiên.
            if (
                match &&
                (!bestMatch || match.staticSegmentCount > bestMatch.staticSegmentCount)
            ) {
                bestMatch = {
                    route,
                    params: match.params,
                    staticSegmentCount: match.staticSegmentCount,
                };
            }
        }
    }

    if (!bestMatch) {
        return undefined;
    }

    return {
        route: bestMatch.route,
        params: bestMatch.params,
    };
}

function matchPath(
    routePath: string,
    requestPath: string,
): Omit<RouteMatch, "route"> | undefined {
    const routeSegments = getPathSegments(routePath);
    const requestSegments = getPathSegments(requestPath);

    if (routeSegments.length !== requestSegments.length) {
        return undefined;
    }

    const params: Array<[string, string]> = [];
    let staticSegmentCount = 0;

    for (let index = 0; index < routeSegments.length; index += 1) {
        const routeSegment = routeSegments[index];
        const requestSegment = requestSegments[index];

        if (routeSegment.startsWith(":")) {
            const paramName = routeSegment.slice(1);
            if (!paramName) {
                return undefined;
            }

            try {
                // URL pathname giữ giá trị đã encode; decode để handler nhận giá trị dễ dùng.
                params.push([paramName, decodeURIComponent(requestSegment)]);
            } catch {
                return undefined;
            }
            continue;
        }

        try {
            if (decodeURIComponent(routeSegment) !== decodeURIComponent(requestSegment)) {
                return undefined;
            }
        } catch {
            return undefined;
        }

        staticSegmentCount += 1;
    }

    return {
        params: Object.fromEntries(params),
        staticSegmentCount,
    };
}

function getPathSegments(path: string): string[] {
    return path === "/" ? [] : path.slice(1).split("/");
}
