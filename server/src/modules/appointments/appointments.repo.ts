import { Database } from "../../infrastructure/database/db.js";
import {
  ApiError,
  vietnamDate,
  vietnamHour,
} from "../../shared/responseHepler/index.js";
import {
  AppointmentInsertParam,
  AppointmentDataRow,
} from "./appointments.types.js";

const database = new Database();

export async function findPatientById(
  userId: number,
  db: Pick<Database, "withConnection"> = database,
): Promise<{ patientId: number }[]> {
  const sql = "SELECT id AS patientId FROM patients WHERE user_id = :userId";

  try {
    let rows: { patientId: number }[] = [];
    await db.withConnection(async (conn) => {
      rows = await conn.query({ sql, namedPlaceholders: true }, { userId });
    });

    return rows;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}

export async function findBookableSlot(
  timeSlotId: number,
  db: Pick<Database, "withConnection"> = database,
): Promise<
  {
    fee: number;
    hospitalId: number;
  }[]
> {
  const sql = `
    SELECT d.consultation_fee AS fee, d.hospital_id AS hospitalId
    FROM time_slots ts
      JOIN schedules s ON s.id = ts.schedule_id AND s.status = 'WORKING'
      JOIN doctors d ON d.id = s.doctor_id AND d.status = 'ACTIVE'
    WHERE ts.id = :timeSlotId
      AND TIMESTAMP(s.work_date, ts.start_time) > :currDateTime
      AND s.work_date <= :currDate + INTERVAL 3 MONTH
  `;

  const date = new Date();
  const currDate = vietnamDate(date);
  const currTime = vietnamHour(date);
  const currDateTime = currDate + " " + currTime;

  try {
    let rows: {
      fee: number;
      hospitalId: number;
    }[] = [];

    await db.withConnection(async (conn) => {
      rows = await conn.query(
        { sql, namedPlaceholders: true },
        {
          timeSlotId,
          currDate,
          currDateTime,
        },
      );
    });

    return rows;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}

export async function insertIntoAppointment(
  params: AppointmentInsertParam,
  db: Pick<Database, "withConnection"> = database,
): Promise<number> {
  const sql = `
    INSERT INTO appointments
      (patient_id, hospital_id, time_slot_id, visit_type, reason, note, fee, status)
    VALUES
      (:patientId, :hospitalId, :timeSlotId, :visitType, :reason, :note, :fee, 'CONFIRMED')
  `;

  const validParams: AppointmentInsertParam = {
    ...params,
    note: params.note ?? null,
  };

  try {
    let result: unknown;

    await db.withConnection(async (conn) => {
      await conn.beginTransaction();
      try {
        await conn.query(`SELECT id FROM patients WHERE id = ? FOR UPDATE`, [
          params.patientId,
        ]);
        const check = await conn.query(
          {
            sql: `
              SELECT a.id
              FROM appointments a
                JOIN time_slots ts ON ts.id = a.time_slot_id
                JOIN schedules s ON s.id = ts.schedule_id
                JOIN time_slots nts ON nts.id = :timeSlotId
                JOIN schedules ns ON ns.id = nts.schedule_id
              WHERE a.patient_id = :patientId
                AND a.status IN ('PENDING', 'CONFIRMED')
                AND s.work_date = ns.work_date
                AND ts.start_time = nts.start_time`,
            namedPlaceholders: true,
          },
          {
            timeSlotId: params.timeSlotId,
            patientId: params.patientId,
          },
        );

        if (check.length !== 0) {
          throw new ApiError("ANOTHER_SLOT_ACTIVE");
        }

        result = await conn.query(
          { sql, namedPlaceholders: true },
          validParams,
        );

        await conn.commit();
      } catch (error) {
        await conn.rollback();
        console.error(error instanceof Error ? error.message : error);
        throw error;
      }
    });

    if (
      typeof result !== "object" ||
      result === null ||
      !("insertId" in result)
    ) {
      throw new ApiError("DB_QUERY_FAIL");
    }

    return Number(result.insertId);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error instanceof Error) {
      const errno = "errno" in error ? error.errno : undefined;
      if (errno !== undefined && errno === 1062) {
        throw new ApiError("SLOT_TAKEN");
      }
      console.error(error.message);
    } else {
      console.error(error);
    }
  }

  throw new ApiError("DB_QUERY_FAIL");
}

export async function findBookedAppointment(
  appointmentId: number,
  db: Pick<Database, "withConnection"> = database,
): Promise<AppointmentDataRow[]> {
  const sql = `
    SELECT
      a.id AS appointmentId, a.status, a.visit_type AS visitType,
      a.reason, a.note, a.fee AS consultationFee,
      pu.full_name AS patientName, pu.phone, pu.email,
      DATE_FORMAT(pu.dob, '%Y-%m-%d') AS dateOfBirth,
      pu.gender, d.id AS doctorId, du.full_name AS doctorName,
      d.degree, sp.name AS specialty, ts.id AS timeSlotId, DATE_FORMAT(s.work_date, '%Y-%m-%d') AS date,
      TIME_FORMAT(ts.start_time, '%H:%i') AS startTime,
      TIME_FORMAT(ts.end_time, '%H:%i') AS endTime,
      h.id AS hospitalId, h.name AS hospitalName,
      h.address AS hospitalAddress
    FROM appointments a
      JOIN patients p ON p.id = a.patient_id
      JOIN users pu ON pu.id = p.user_id
      JOIN time_slots ts ON ts.id = a.time_slot_id
      JOIN schedules s ON s.id = ts.schedule_id
      JOIN doctors d ON d.id = s.doctor_id
      JOIN users du ON du.id = d.user_id
      JOIN specialties sp ON sp.id = d.specialty_id
      JOIN hospitals h ON h.id = a.hospital_id
    WHERE a.id = :appointmentId
  `;

  try {
    let rows: AppointmentDataRow[] = [];

    await db.withConnection(async (conn) => {
      rows = await conn.query(
        { sql, namedPlaceholders: true },
        {
          appointmentId,
        },
      );
    });

    return rows;
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}
