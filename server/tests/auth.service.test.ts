import { describe, it, expect } from "vitest";
import {
  loginService,
  type SafePatient,
  type LoginResult,
} from "../src/services/auth.service.js";

interface LoginServiceCase {
  title: string;
  phone: string;
  password: string;
  expected: LoginResult;
}

const phone = "0901234567";
const password = "123456";

const safePatient: SafePatient = {
  id: "pat-001",
  fullName: "Nguyễn Văn An",
  phone: "0901234567",
  gender: "MALE",
  dob: "2000-05-15",
};

const successRes: LoginResult = {
  success: true,
  patient: safePatient,
};

const invalidCredentialsRes: LoginResult = {
  success: false,
  code: "INVALID_CREDENTIALS",
  message: "Số điện thoại hoặc mật khẩu không đúng",
  statusCode: 401,
};

const emptyCredentialsRes: LoginResult = {
  success: false,
  code: "VALIDATION_ERROR",
  message: "Vui lòng nhập đầy đủ số điện thoại và mật khẩu",
  statusCode: 400,
};

const cases: LoginServiceCase[] = [
  {
    title: "correct phone and password",
    phone: phone,
    password: password,
    expected: successRes,
  },
  {
    title: "wrong phone",
    phone: "0935555542",
    password: password,
    expected: invalidCredentialsRes,
  },
  {
    title: "wrong password",
    phone: phone,
    password: "Nhamnhi123",
    expected: invalidCredentialsRes,
  },
  {
    title: "whitespace characters password",
    phone: phone,
    password: "\r\t\n",
    expected: emptyCredentialsRes,
  },
];

describe("loginService", () => {
  it.each(cases)("check $title", ({ phone, password, expected }) => {
    expect(loginService(phone, password)).toEqual(expected);
  });
});
