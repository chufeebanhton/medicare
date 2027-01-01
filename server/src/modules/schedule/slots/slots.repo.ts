import { Database } from "../../../infrastructure/database/db.js";
import { SlotsListRow } from "./slots.types.js";
import {
  vietnamDate,
  vietnamHour,
} from "../../../shared/responseHepler/index.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

const database = new Database();

export async function findSlots(
  scheduleId: number,
  db: Pick<Database, "withConnection"> = database,
): Promise<SlotsListRow[]> {
  const date = new Date();
  const currDate = vietnamDate(date);
  const currTime = vietnamHour(date);
  const currDateTime = currDate + " " + currTime;

  const sql: string = `
    SELECT s.id AS scheduleId,
            DATE_FORMAT(s.work_date, '%Y-%m-%d') AS workingDate,
            s.work_date BETWEEN :currDate AND :currDate + INTERVAL 3 MONTH AS inRange,ts.id AS timeSlotId,
            TIME_FORMAT(ts.start_time, '%H:%i') AS startTime,
            TIME_FORMAT(ts.end_time, '%H:%i') AS endTime,
            a.id IS NULL
              AND TIMESTAMP(s.work_date, ts.start_time) > :currDateTime AS isAvailable
    FROM schedules s
      JOIN doctors d ON d.id = s.doctor_id AND d.status = 'ACTIVE'
      LEFT JOIN time_slots ts ON ts.schedule_id = s.id
      LEFT JOIN appointments a
        ON a.time_slot_id = ts.id AND a.status IN ('PENDING', 'CONFIRMED')
    WHERE s.id = :scheduleId AND s.status = 'WORKING'
    ORDER BY ts.start_time
    `;

  try {
    let rows: SlotsListRow[] = [];

    await db.withConnection(async (connection) => {
      rows = await connection.query(
        {
          sql,
          namedPlaceholders: true,
        },
        {
          currDate,
          currDateTime,
          scheduleId,
        },
      );
    });
    return rows;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}
