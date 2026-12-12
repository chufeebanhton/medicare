import { describe, expect, it } from "vitest";

import { parseRegisterInput } from "../src/modules/auth/auth.schema.js";

const validRegistration = {
  fullName: "Nguyen Van A",
  email: "patient@example.com",
  password: "secret123",
  phoneNumber: "0901234567",
  gender: "MALE",
  dateOfBirth: "1997-04-12",
};

describe("parseRegisterInput", () => {
  it("normalizes and returns the required profile fields", () => {
    expect(parseRegisterInput({
      ...validRegistration,
      fullName: " Nguyen Van A ",
      email: " Patient@Example.com ",
      phoneNumber: " 0901234567 ",
      gender: " MALE ",
      dateOfBirth: " 1997-04-12 ",
    })).toEqual({
      fullName: "Nguyen Van A",
      email: "patient@example.com",
      password: "secret123",
      phoneNumber: "0901234567",
      gender: "MALE",
      dateOfBirth: "1997-04-12",
    });
  });

  it("requires all profile fields", () => {
    const { phoneNumber: _phoneNumber, ...registration } = validRegistration;

    expect(() => parseRegisterInput(registration)).toThrow(
      "Full name, email, password, phone number, gender and date of birth are required",
    );
  });

  it.each([
    [{ phoneNumber: "090123456" }, "Invalid phone number"],
    [{ phoneNumber: "1901234567" }, "Invalid phone number"],
    [{ phoneNumber: "09012345a7" }, "Invalid phone number"],
    [{ gender: "lgbt" }, "Invalid gender"],
    [{ dateOfBirth: "1997-02-29" }, "Invalid date of birth"],
    [{ dateOfBirth: "1997-4-12" }, "Invalid date of birth"],
    [{ dateOfBirth: "2999-01-01" }, "Date of birth cannot be in the future"],
  ])("rejects invalid profile fields", (overrides, message) => {
    expect(() => parseRegisterInput({
      ...validRegistration,
      ...overrides,
    })).toThrow(message);
  });
});
