import { ApiError } from "../../../shared/responseHepler/index.js";
import { findPhoneById } from "./me.repo.js";
import type { MeField, MeResponseData } from "./phone.types.js";
// Hàm che số điện thoại
import { maskPhone } from "../../../shared/units/mark.js";

export async function getPhone(
    userId: number,
    fields: MeField[],
): Promise<MeResponseData> {
    const row = await findPhoneById(userId);
  
    if (row === undefined) {
        throw new ApiError("UNAUTHORIZED_USER");
    }
    return row;
}