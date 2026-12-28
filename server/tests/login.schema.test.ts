import { describe, expect, it } from "vitest";
import { parseLoginBody } from "../src/modules/auth/login/login.schema";
import { LoginBody } from "../src/modules/auth/login/login.types";
import { ApiError } from "../src/shared/responseHepler/index";

interface ParseLoginBodyCase {
  title: string;
  input: unknown;
  expected: LoginBody | ApiError;
}

const INVALID_REQUEST = new ApiError("INVALID_REQUEST");
const INVALID_CREDENTIALS = new ApiError("INVALID_CREDENTIALS");

const phone = "0935555555";
const password = "Nhamnhi123";

const cases: ParseLoginBodyCase[] = [
  // pass
  {
    title: "accepts a phone and password",
    input: { identifier: phone, password },
    expected: { identifier: phone, password },
  },
  {
    title: "trims the identifier",
    input: { identifier: ` ${phone} `, password },
    expected: { identifier: phone, password },
  },
  {
    title: "drops extra fields",
    input: { identifier: phone, password, role: "ADMIN" },
    expected: { identifier: phone, password },
  },
  {
    title: "keeps spaces around the password",
    input: { identifier: phone, password: " pass word " },
    expected: { identifier: phone, password: " pass word " },
  },
  // wrong body
  { title: "rejects null", input: null, expected: INVALID_REQUEST },
  { title: "rejects a string body", input: "hello", expected: INVALID_REQUEST },
  { title: "rejects an array", input: [], expected: INVALID_REQUEST },
  { title: "rejects an empty object", input: {}, expected: INVALID_REQUEST },
  // wrong fields
  {
    title: "rejects a missing password",
    input: { identifier: phone },
    expected: INVALID_REQUEST,
  },
  {
    title: "rejects a number identifier",
    input: { identifier: 935555555, password },
    expected: INVALID_REQUEST,
  },
  {
    title: "rejects a number password",
    input: { identifier: phone, password: 123 },
    expected: INVALID_REQUEST,
  },
  {
    title: "rejects an empty identifier",
    input: { identifier: "", password },
    expected: INVALID_REQUEST,
  },
  {
    title: "rejects an empty password",
    input: { identifier: phone, password: "" },
    expected: INVALID_REQUEST,
  },
  // blank (your current choice: 401)
  {
    title: "rejects a blank identifier",
    input: { identifier: "   ", password },
    expected: INVALID_CREDENTIALS,
  },
  {
    title: "rejects a blank password",
    input: { identifier: phone, password: "   " },
    expected: INVALID_CREDENTIALS,
  },
];

describe("parseLoginBody", () => {
  it.each(cases)("$title", ({ input, expected }) => {
    if (expected instanceof ApiError) {
      expect(() => parseLoginBody(input)).toThrow(expected);
    } else {
      expect(parseLoginBody(input)).toEqual(expected);
    }
  });
});
