import { describe, it, expect } from "vitest";
import { verifyPassword } from "../src/modules/auth/login/password";
import { ApiError } from "../src/shared/responseHepler/index";

interface VerifyPasswordCase {
  title: string;
  password: string;
  stored: string;
  expected: boolean | ApiError;
}

const DB_QUERY_FAIL = new ApiError("DB_QUERY_FAIL");

const correctPassword = "Medicare@123";
const wrongPassword = "Nhamnhi123";
const stored =
  "b93a21b088d59bf57ea64aab5699c2b4:029fdc3234c8def46381b9fb10710cceacdc02ab25cbcf41c9e3b4aa92eb69cefbb25c8fd852aef66f43c95d6bb4e01b226829ff4b11724363c37788ca58c870";

const cases: VerifyPasswordCase[] = [
  // pass
  {
    title: "correct password",
    password: correctPassword,
    stored,
    expected: true,
  },
  {
    title: "wrong password",
    password: wrongPassword,
    stored,
    expected: false,
  },
  {
    title: "disabled role",
    password: correctPassword,
    stored: "DISABLED",
    expected: false,
  },
  {
    title: "damaged stored hash, wrong format: missing ':'",
    password: correctPassword,
    stored: "abc",
    expected: false,
  },
  {
    title: "damaged stored hash, wrong format: missing salt",
    password: correctPassword,
    stored: ":123",
    expected: false,
  },
  {
    title: "damaged stored hash, wrong format: missing key",
    password: correctPassword,
    stored: "abc:",
    expected: false,
  },
  {
    title: "damaged stored hash, insufficient bytes length",
    password: correctPassword,
    stored:
      "b93a21b088d59bf57ea64aab5699c2b4:029fdc3234c8def46381b9fb10710cceacdc02ab25cbcf41c9e3b4aa92eb69cefbb25c8fd852aef66f43c95d",
    expected: DB_QUERY_FAIL,
  },
];

describe("verifyPassword", () => {
  it.each(cases)("$title", async ({ password, stored, expected }) => {
    if (expected instanceof ApiError) {
      await expect(() => verifyPassword(password, stored)).rejects.toThrow(
        expected,
      );
    } else {
      expect(await verifyPassword(password, stored)).toBe(expected);
    }
  });
});
