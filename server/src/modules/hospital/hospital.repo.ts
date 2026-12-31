import { Database } from "../../infrastructure/database/db.js";
import { ApiError } from "../../shared/responseHepler/index.js";

export type Hospital = {
    id: number,
    name: string,
    address: string,
    description: string
}

const database = new Database();

export async function getHospital(
    value?: string,
    db: Pick<Database, "withConnection"> = database,
): Promise<Hospital[]> {
    const query = `
        
    `;

    try {
        return await db.withConnection<Hospital[]>(query, [value]);
    } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        throw new ApiError("DB_QUERY_FAIL");
    }
}
