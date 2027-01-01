import { Database } from "../../infrastructure/database/db.js";
import { ApiError } from "../../shared/responseHepler/index.js";
import {
  DoctorQueryParam,
  DoctorDataRow,
  DoctorsList,
} from "./doctors.types.js";
import { vietnamDate, vietnamHour } from "../../shared/responseHepler/index.js";

const database = new Database();

export function vietnamDate(now: Date = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
}

export function vietnamHour(now: Date = new Date()): string {
  return now.toLocaleTimeString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
}

export async function findDoctors(
  params: DoctorQueryParam,
  db: Pick<Database, "withConnection"> = database,
): Promise<DoctorsList> {
  const page = params.page;
  const limit = params.limit;
  const name = params.name;
  const specialtyId = params.specialtyId;
  const hospitalId = params.hospitalId;
  const sort = params.sort;
  const date = new Date();
  const currDate = vietnamDate(date);
  const currTime = vietnamHour(date);
  const offset = (page - 1) * limit;

  let selectQuery: string = `
        SELECT
          d.id AS id,
          u.full_name AS fullName,
          d.degree AS degree,
          d.practicing_since AS practicingSince,
          s.name AS specialty,
          h.name AS hospitalName,
          d.consultation_fee AS consultationFee,
          (SELECT CONCAT(sch.work_date, 'T', ts.start_time, '+07:00')
            FROM schedules sch
            JOIN time_slots ts ON ts.schedule_id = sch.id
            LEFT JOIN appointments a ON a.active_slot_id = ts.id
            WHERE sch.doctor_id = d.id
              AND sch.status = 'WORKING'
              AND a.id IS NULL
              AND (sch.work_date > ? OR (sch.work_date = ? AND ts.start_time > ?))
            ORDER BY sch.work_date, ts.start_time
            LIMIT 1) AS nearestSlot `;
  const selectCountQuery: string = `SELECT COUNT(*) as total `;
  const fromJoinQuery: string = `
    FROM doctors d
    JOIN users u ON u.id = d.user_id
    JOIN specialties s ON s.id = d.specialty_id 
    JOIN hospitals h ON h.id = d.hospital_id `;
    
  let whereQuery: string = `WHERE d.status = 'ACTIVE' `;
  const orderByQueries = {
    default: `ORDER BY nearestSlot IS NULL, nearestSlot, u.full_name, d.id `,
    price_asc: `ORDER BY d.consultation_fee ASC, nearestSlot IS NULL, nearestSlot, u.full_name, d.id `,
    price_desc: `ORDER BY d.consultation_fee DESC, nearestSlot IS NULL, nearestSlot, u.full_name, d.id `,
  } as const;
  const orderByQuery = orderByQueries[sort];
  const limitOffsetQuery: string = `LIMIT ? OFFSET ? `;

  const values: unknown[] = [currDate, currDate, currTime];
  const whereValues: unknown[] = [];

  if (specialtyId) {
    whereQuery += "AND d.specialty_id = ? ";
    whereValues.push(specialtyId);
  }
  if (name) {
    whereQuery += "AND u.full_name LIKE ? ";
    const safeName = name.replace(/[\\%_]/g, "\\$&");
    whereValues.push(`%${safeName}%`);
  }
  if (hospitalId !== undefined) {
    whereQuery += "AND d.hospital_id = ? ";
    whereValues.push(hospitalId);
  }

  const doctorsQuery =
    selectQuery + fromJoinQuery + whereQuery + orderByQuery + limitOffsetQuery;
  const countQuery = selectCountQuery + fromJoinQuery + whereQuery;

  values.push(...whereValues);
  values.push(limit, offset);

  try {
    const rows = await db.withConnection<DoctorDataRow[]>(doctorsQuery, values);

    const totalRows = await db.withConnection<{ total: bigint }[]>(
      countQuery,
      whereValues,
    );
    const total = Number(totalRows[0].total);

    const result: DoctorsList = {
      doctors: rows,
      total,
    };
    return result;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}
