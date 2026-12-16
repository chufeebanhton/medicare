import { mockPatients, type Patient } from "../mock/patients.mock.js";

export interface SafePatient {
  id: string;
  fullName: string;
  phone: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  dob: string;
}

export interface RegisterInput {
  fullName: string;
  phone: string;
  password: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  dob: string;
} 

export type AuthResult =
  | {
      success: true;
      patient: SafePatient;
    }
  | {
      success: false;
      code: string;
      message: string;
      statusCode: number;
    };

export type LoginResult =
  | {
      success: true;
      patient: SafePatient;
    }
  | {
      success: false;
      code: string;
      message: string;
      statusCode: number;
    };

export function loginService(phone: string, password: string): LoginResult {
  console.log(phone, password);
  if (!phone || !password) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Vui lòng nhập đầy đủ số điện thoại và mật khẩu",
      statusCode: 400
    };
  }

  const foundPatient = mockPatients.find(
    (item) => item.phone === phone && item.password === password
  );

  if (!foundPatient) {
    return {
      success: false,
      code: "INVALID_CREDENTIALS",
      message: "Số điện thoại hoặc mật khẩu không đúng",
      statusCode: 401
    };
  }

  const safePatient: SafePatient = {
    id: foundPatient.id,
    fullName: foundPatient.fullName,
    phone: foundPatient.phone,
    gender: foundPatient.gender,
    dob: foundPatient.dob
  };

  return {
    success: true,
    patient: safePatient
  };
}

export function registerService(input: RegisterInput): AuthResult {
  if (!input.fullName || !input.phone || !input.password || !input.dob) {
    return {
      success: false,
      code: "VALIDATION_ERROR",
      message: "Vui lòng nhập đầy đủ họ tên, số điện thoại, mật khẩu và ngày sinh",
      statusCode: 400
    };
  }

  const isPhoneExisted = mockPatients.some(
    (item) => item.phone === input.phone
  );

  if (isPhoneExisted) {
    return {
      success: false,
      code: "PHONE_ALREADY_EXISTS",
      message: "Số điện thoại này đã được đăng ký",
      statusCode: 409
    };
  }

  const newPatient: Patient = {
    id: `pat-00${mockPatients.length + 1}`,
    fullName: input.fullName,
    phone: input.phone,
    password: input.password,
    gender: input.gender,
    dob: input.dob
  };

  // Lưu tài khoản mới vào mảng trên RAM
  mockPatients.push(newPatient);

  const safePatient: SafePatient = {
    id: newPatient.id,
    fullName: newPatient.fullName,
    phone: newPatient.phone,
    gender: newPatient.gender,
    dob: newPatient.dob
  };

  return {
    success: true,
    patient: safePatient
  };
}