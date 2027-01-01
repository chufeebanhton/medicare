import { Database } from "../../../infrastructure/database/db.js";
import { WorkingDaysData } from "./workingdays.types.js";
import { ApiError } from "../../../shared/responseHepler/index.js";
import {
  vietnamDate,
  vietnamHour,
} from "../../../shared/responseHepler/index.js";

const database = new Database();

export async function doesDoctorExists(
  doctorId: number,
  db: Pick<Database, "withConnection"> = database,
): Promise<boolean> {
  try {
    const rows = await db.withConnection<number[]>(
      `SELECT id FROM doctors WHERE id = ? AND status = 'ACTIVE'`,
      [doctorId],
    );
    return rows.length === 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}

export async function findWorkingDays(
  doctorId: number,
  db: Pick<Database, "withConnection"> = database,
): Promise<WorkingDaysData[]> {
  const date = new Date();
  const currDate = vietnamDate(date);
  const currTime = vietnamHour(date);
  const currDateTime = currDate + " " + currTime;

  const query: string = `
    SELECT DATE_FORMAT(s.work_date, '%Y-%m-%d') AS date,
    CASE
      WHEN s.status = 'OFF' THEN 'OFF'
      WHEN COUNT(CASE WHEN a.id IS NULL THEN ts.id END) > 0 THEN 'AVAILABLE'
      ELSE 'FULL'
    END AS status,
    CASE WHEN s.status = 'OFF' THEN NULL ELSE s.id END AS scheduleId
    FROM schedules s
    LEFT JOIN time_slots ts
      ON ts.schedule_id = s.id AND TIMESTAMP(s.work_date, ts.start_time) > :currDateTime
    LEFT JOIN appointments a
      ON a.time_slot_id = ts.id
        AND a.status IN ('PENDING', 'CONFIRMED')
    WHERE s.doctor_id = :doctorId
          AND s.work_date BETWEEN :currDate AND :currDate + INTERVAL 3 MONTH
    GROUP BY s.id, s.work_date, s.status
    ORDER BY s.work_date`;

  try {
    let rows: WorkingDaysData[] = [];
    await db.withConnection(async (connection) => {
      rows = await connection.query(
        {
          sql: query,
          namedPlaceholders: true,
        },
        {
          currDateTime,
          doctorId,
          currDate,
        },
      );
    });
    const data: WorkingDaysData[] = rows.map((r) => ({
      ...r,
      scheduleId: r.scheduleId === null ? null : Number(r.scheduleId),
    }));
    return data;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}
