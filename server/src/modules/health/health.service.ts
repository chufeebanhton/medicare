import { Database } from "../../infrastructure/database/db.js";

const database = new Database();

export type HealthStatus =
    | {
          status: "ok";
          database: "connected";
      }
    | {
          status: "unavailable";
          database: "disconnected";
      };

export async function check(_body: unknown, _req: unknown, params: unknown, _authContext: unknown): Promise<HealthStatus> {
    try {
        await database.withConnection(async (connection) => {
            await connection.ping();
        });
        return { status: "ok", database: "connected" };
    } catch {
        return { status: "unavailable", database: "disconnected" };
    }
}
