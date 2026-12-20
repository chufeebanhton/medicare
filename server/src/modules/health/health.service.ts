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
    console.log(params);
    try {
        await database.withConnection(async (connection) => {
            await connection.ping();
        });
        const user = await database.withConnection("SELECT * FROM users WHERE id = ?",
        [1]);
        console.log(user);
        return { status: "ok", database: "connected" };
    } catch {
        return { status: "unavailable", database: "disconnected" };
    }
}
