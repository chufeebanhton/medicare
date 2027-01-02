export const ME_FIELDS = [
  "fullName",
  "phone",
  "email",
  "dob",
  "gender",
  "role",
] as const;

export type MeField = (typeof ME_FIELDS)[number];

// Query sau khi parse: luôn là mảng, không truyền thì là tất cả field
export interface MeQueryParam {
  fields: MeField[];
}

// Đủ tất cả field
export interface MeData {
  fullName: string;
  phone: string;
  email: string | null;
  dob: string; // YYYY-MM-DD
  gender: "MALE" | "FEMALE" | "OTHER";
  role: "PATIENT" | "DOCTOR" | "ADMIN";
}

// Nằm trong data của response: chỉ có các field được chọn
export type MeResponseData = Partial<MeData>;