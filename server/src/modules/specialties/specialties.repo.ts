import {ApiError} from "../../shared/responseHepler/index.js"
import {Database} from "../../infrastructure/database/db.js"
import {SpecialtyRow}from "../specialties/specialties.types.js"

const database = new Database;
/**
 * Được gọi bởi: specialties.service (listSpecialties)
 * Gọi: database.query
 *
 * Lấy toàn bộ chuyên khoa kèm tổng số bác sĩ ACTIVE, sắp xếp theo id tăng dần.
 * @returns Mảng dòng dữ liệu thô SpecialtyRow[] từ MariaDB
 */
export async function findAllspecialties(): Promise <SpecialtyRow[]>{
    let rows: unknown;
    try{
        rows = await database.query<unknown>(
            `
            SELCET
            s.id,
            s.name,
            COUNT(d.id) AS total_doctor
            from specialties s
            LEFT JOIN doctors d
                ON d.specialty_id = s.d
                AND d.status = 'ACTIVE'
            GROUP BY s.id, s.name
            ORDER BY s.id ASC
            `,
        )
    }catch(error){
        console.log("Failed to query specialties:", error)
        throw new ApiError("DB_QUERY_FAIL")
    }
    if (!Array.isArray(rows)){
        throw new ApiError("DB_QUERY_FAIL");
    }
    return rows as SpecialtyRow[]
} 
