import { ApiError } from "../../../shared/responseHepler/index.js";
import {
  ME_FIELDS,
  type MeField,
  type MeQueryParam,
  type MeResponseData,
} from "./me.types.js";

function isMeField(value: string): value is MeField {
  return (ME_FIELDS as readonly string[]).includes(value);
}

/** Validate query client gửi lên. Sai thì throw INVALID_REQUEST (400) */
export function parseMeQueryParam(param: URLSearchParams): MeQueryParam {
  const all = param.getAll("fields");

  // không truyền fields -> lấy tất cả
  if (all.length === 0) {
    return { fields: [...ME_FIELDS] };
  }

  // fields bị lặp lại trên URL
  if (all.length > 1) {
    console.error(all, new Error("Field bị lặp lại"));
    throw new ApiError("INVALID_REQUEST");
  }

  const values = all[0]!.split(",");

  // chặn rỗng và tên field lạ
  if (!values.every(isMeField)) {
    console.error(values, new Error("field lạ hoặc rỗng"));
    throw new ApiError("INVALID_REQUEST");
  }

  // chặn trùng tên
  if (new Set(values).size !== values.length) {
    console.error(values, new Error("fields trùng"));
    throw new ApiError("INVALID_REQUEST");
  }

  return { fields: values };
}

const isText = (v: unknown) => typeof v === "string" && v !== "";

const ME_VALIDATORS: Record<MeField, (v: unknown) => boolean> = {
  fullName: isText,
  phone: isText,
  email: (v) => v === null || isText(v),
  dob: (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v),
  gender: (v) => v === "MALE" || v === "FEMALE" || v === "OTHER",
  role: (v) => v === "PATIENT" || v === "DOCTOR" || v === "ADMIN",
};

/** Validate row lấy từ DB và chỉ giữ lại các field được chọn */
export function parseMeData(row: unknown, fields: MeField[]): MeResponseData {
  if (typeof row !== "object" || row === null) {
    throw new ApiError("INTERNAL_SERVER_ERROR");
  }

  const record = row as Record<string, unknown>;

  const entries = fields.map((field) => {
    const value = record[field];
    if (!ME_VALIDATORS[field](value)) {
      console.error(`parseMeData: field "${field}" không hợp lệ`);
      throw new ApiError("INTERNAL_SERVER_ERROR");
    }
    return [field, value] as const;
  });

  return Object.fromEntries(entries) as MeResponseData;
}