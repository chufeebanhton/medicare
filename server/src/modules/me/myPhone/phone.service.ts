import { ApiError } from "../../../shared/responseHepler/index.js";
import { findMyPhoneById } from "./phone.repo.js";
import type { MyPhoneData } from "./phone.types.js";
import { parseMeData } from "../me/me.schema.js";

export async function getMyPhone(userId: number): Promise<MyPhoneData> {
  const row = await findMyPhoneById(userId);
  if (row === undefined) {
    throw new ApiError("UNAUTHORIZED_USER");
  }

  // đã validate phone, và không che số
  return parseMeData(row, ["phone"]) as MyPhoneData;
}