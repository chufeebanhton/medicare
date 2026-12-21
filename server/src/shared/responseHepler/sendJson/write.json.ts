import type { ServerResponse } from "node:http";

export function sendJson<T>(
    res: ServerResponse,
    statusCode: number,
    body: T,
): void {
    if (res.headersSent) {
        res.destroy();
        return;
    }

    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
    });

    res.end(JSON.stringify(body));
}