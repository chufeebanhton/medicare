import { ApiError } from "../../../shared/responseHepler/index.js";
import { findMeById } from "./me.repo.js";
import { parseMeData } from "./me.schema.js";
import type { MeField, MeResponseData } from "./me.types.js";
// Hàm che số điện thoại
import { maskPhone } from "../../../shared/units/mark.js";

export async function getMe(
    userId: number,
    fields: MeField[],
): Promise<MeResponseData> {
    const row = await findMeById(userId);
  
    const me = parseMeData(row, fields);

    // Che số điện thoại
    if (me.phone !== undefined) {
        me.phone = maskPhone(me.phone);
    }

    if (row === undefined) {
        throw new ApiError("UNAUTHORIZED_USER");
    }

  return me;
}