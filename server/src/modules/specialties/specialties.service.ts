import { ApiError } from "../../shared/responseHepler/index.js"
import { findAllspecialties } from "../specialties/specialties.repo.js"
import type {
    SpecialtyResponse,
    SpecialtyRow
} from "../specialties/specialties.types.js"
/**
 * chuyển và kiểm tra giá trị số đếm bác sĩ về number nguyên an toàn >= 0.
 * chặn riêng mỗi chuỗi rỗng/ khoảng trắng và null/object
 */
function parseDoctorCount(value: unknown): number{
    if(typeof value === "string" && value.trim() === ""){
        throw new ApiError ("DB_QUERY_FAIL");
    }
    if(
        typeof value !== "number" &&
        typeof value !== "bigint" &&
        typeof value !== "string"
    ){
        throw new ApiError ("DB_QUERY_FAIL")
    }
    const pased = Number (value);
    if(!Number.isSafeInteger(pased || pased < 0)){
        throw new ApiError("DB_QUERY_FAIL")
    }
    return pased;
}
/**
 * Chuyển một dòng dữ liệu thô từ DB trả về clinet
 */
function mapSpecialtyRow(row: SpecialtyRow): SpecialtyResponse {
    const id = Number(row.id);
    if (!Number.isSafeInteger(id) || id <= 0){
        throw new ApiError("DB_QUERY_FAIL")
    } 
    if(typeof row.name !== "string"){
        throw new ApiError("DB_QUERY_FAIL")
    }
    return{
        id,
        specialtyName: row.name,
        totalDoctor: parseDoctorCount(row.total_doctor)
    }
}
/**
 * Được gọi bởi: specialties.controller (listSpecialtiesCtrl)
 * gọi findAllSpeciaties
 * 
 * Lấy danh sách chuyên khoa đã chuẩn hoá dữ liệu (rỗng thì trả [])
 * @return mảng SpecialtyReponse[]
 */
export async function listSpecialties(): Promise<SpecialtyResponse[]>{
    const rows = await findAllspecialties();
    return rows.map(mapSpecialtyRow)
}
