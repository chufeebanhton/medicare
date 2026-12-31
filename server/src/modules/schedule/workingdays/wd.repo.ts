import { Database } from "../../../infrastructure/database/db.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

export type WorkingDateRow = {
    date: string;
    status: "OFF" | "FULL" | "AVAILABLE";
    scheduleId: number | null;
};

const database = new Database();

export async function wdRepo(
    doctorId: number,
    db: Pick<Database, "withConnection"> = database,
): Promise<WorkingDateRow[]> {
    const query = `
        WITH RECURSIVE calendar AS (
            SELECT CURRENT_DATE AS work_date

            UNION ALL

            SELECT DATE_ADD(work_date, INTERVAL 1 DAY)
            FROM calendar
            WHERE work_date < DATE_ADD(CURRENT_DATE, INTERVAL 3 MONTH)
        ),
        daily_schedule AS (
            SELECT
                s.id AS schedule_id,
                s.doctor_id,
                s.work_date,
                s.status AS schedule_status,
                COUNT(ts.id) AS total_slots,
                COUNT(a.id) AS booked_slots
            FROM schedules s
            LEFT JOIN time_slots ts
                ON ts.schedule_id = s.id
            LEFT JOIN appointments a
                ON a.active_slot_id = ts.id
            WHERE s.doctor_id = ?
              AND s.work_date BETWEEN CURRENT_DATE
                                  AND DATE_ADD(CURRENT_DATE, INTERVAL 3 MONTH)
            GROUP BY
                s.id,
                s.doctor_id,
                s.work_date,
                s.status
        )
        SELECT
            DATE_FORMAT(c.work_date, '%Y-%m-%d') AS date,
            CASE
                WHEN ds.schedule_id IS NULL THEN 'OFF'
                WHEN ds.schedule_status = 'OFF' THEN 'OFF'
                WHEN ds.total_slots = 0 THEN 'FULL'
                WHEN ds.booked_slots >= ds.total_slots THEN 'FULL'
                ELSE 'AVAILABLE'
            END AS status,
            CASE
                WHEN ds.schedule_status = 'WORKING' THEN ds.schedule_id
                ELSE NULL
            END AS scheduleId
        FROM calendar c
        LEFT JOIN daily_schedule ds
            ON ds.work_date = c.work_date
        ORDER BY c.work_date ASC
    `;

    try {
        return await db.withConnection<WorkingDateRow[]>(query, [doctorId]);
    } catch (error) {
        console.error(error instanceof Error ? error.message : error);
        throw new ApiError("DB_QUERY_FAIL");
    }
}
