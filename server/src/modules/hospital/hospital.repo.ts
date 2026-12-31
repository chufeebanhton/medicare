import { Database } from "../../infrastructure/database/db.js";
import { ApiError } from "../../shared/responseHepler/index.js";
import type { Hospital } from "./hospital.types.js";

export type HospitalDbRow = Omit<Hospital, "description"> & {
    description: string | null;
};

const database = new Database();

export async function getHospitals(
    value?: string,
    db: Pick<Database, "withConnection"> = database,
): Promise<Hospital[]> {
    const keyword = value?.trim() || null;
    const query = `
        SELECT
            id,
            name,
            address,
            description
        FROM hospitals
        WHERE (
            ? IS NULL
            OR name LIKE CONCAT('%', ?, '%')
            OR address LIKE CONCAT('%', ?, '%')
        )
        ORDER BY name ASC
    `;

    try {
        const rows = await db.withConnection<HospitalDbRow[]>(query, [keyword, keyword, keyword]);
        return rows.map((row) => ({ ...row, description: row.description ?? "" }));
    } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        throw new ApiError("DB_QUERY_FAIL");
    }
}
