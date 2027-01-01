import { describe, it, expect } from "vitest";
import { parseDoctorQueryParam } from "../src/modules/doctors/doctors.schema";
import { DoctorQueryParam } from "../src/modules/doctors/doctors.types";
import { ApiError } from "../src/shared/responseHepler/index";

interface Case {
  title: string;
  input: URLSearchParams;
  expected: DoctorQueryParam | ApiError;
}

const INVALID_REQUEST = new ApiError("INVALID_REQUEST");
const MAX_SAFE_INTEGER_PLUS_1 = Number.MAX_SAFE_INTEGER + 1;

const DEFAULTS = { hospitalId: undefined, sort: "default" as const };

const validCases: Case[] = [
  {
    title: "page=3&limit=100",
    input: new URLSearchParams("page=3&limit=100"),
    expected: { ...DEFAULTS, page: 3, limit: 100, name: undefined, specialtyId: undefined },
  },
  {
    title: "page=1&limit=1",
    input: new URLSearchParams("page=1&limit=1"),
    expected: { ...DEFAULTS, page: 1, limit: 1, name: undefined, specialtyId: undefined },
  },
  {
    title: "page=3&limit=100&name=long",
    input: new URLSearchParams("page=3&limit=100&name=long"),
    expected: { ...DEFAULTS, page: 3, limit: 100, name: "long", specialtyId: undefined },
  },
  {
    title: "page=3&limit=100&name=long&specialtyId=3",
    input: new URLSearchParams("page=3&limit=100&name=long&specialtyId=3"),
    expected: { ...DEFAULTS, page: 3, limit: 100, name: "long", specialtyId: 3 },
  },
  {
    title: "page=3&limit=100&name= long &specialtyId=3",
    input: new URLSearchParams("page=3&limit=100&name= long &specialtyId=3"),
    expected: { ...DEFAULTS, page: 3, limit: 100, name: "long", specialtyId: 3 },
  },
  {
    title: "whitespace characters name",
    input: new URLSearchParams(
      "page=3&limit=100&name= \t\nlong\n &specialtyId=3",
    ),
    expected: { ...DEFAULTS, page: 3, limit: 100, name: "long", specialtyId: 3 },
  },
  {
    title: "no params",
    input: new URLSearchParams(""),
    expected: { ...DEFAULTS, page: 1, limit: 10, name: undefined, specialtyId: undefined },
  },
  {
    title: "name=long&specialtyId=3",
    input: new URLSearchParams("name=long&specialtyId=3"),
    expected: { ...DEFAULTS, page: 1, limit: 10, name: "long", specialtyId: 3 },
  },
  {
    title: "name=%20%20&specialtyId=3",
    input: new URLSearchParams("name=%20%20&specialtyId=3"),
    expected: { ...DEFAULTS, page: 1, limit: 10, name: undefined, specialtyId: 3 },
  },
  {
    title: "name=van+an&specialtyId=3",
    input: new URLSearchParams("name=van+an&specialtyId=3"),
    expected: { ...DEFAULTS, page: 1, limit: 10, name: "van an", specialtyId: 3 },
  },
];

const invalidCases: Case[] = [
  {
    title: "page=-1",
    input: new URLSearchParams("page=-1"),
    expected: INVALID_REQUEST,
  },
  {
    title: "page=0",
    input: new URLSearchParams("page=0"),
    expected: INVALID_REQUEST,
  },
  {
    title: "page=2.5",
    input: new URLSearchParams("page=2.5"),
    expected: INVALID_REQUEST,
  },
  {
    title: "page=MAX_SAFE_INTEGER + 1",
    input: new URLSearchParams(`page=${MAX_SAFE_INTEGER_PLUS_1}`),
    expected: INVALID_REQUEST,
  },
  {
    title: "page=abc",
    input: new URLSearchParams(`page=abc`),
    expected: INVALID_REQUEST,
  },
  {
    title: "limit=-1",
    input: new URLSearchParams("limit=-1"),
    expected: INVALID_REQUEST,
  },
  {
    title: "limit=0",
    input: new URLSearchParams("limit=0"),
    expected: INVALID_REQUEST,
  },
  {
    title: "limit=2.5",
    input: new URLSearchParams("limit=2.5"),
    expected: INVALID_REQUEST,
  },
  {
    title: "limit=101",
    input: new URLSearchParams(`limit=101`),
    expected: INVALID_REQUEST,
  },
  {
    title: "limit=abc",
    input: new URLSearchParams(`limit=abc`),
    expected: INVALID_REQUEST,
  },
  {
    title: "specialtyId=-1",
    input: new URLSearchParams("specialtyId=-1"),
    expected: INVALID_REQUEST,
  },
  {
    title: "specialtyId=0",
    input: new URLSearchParams("specialtyId=0"),
    expected: INVALID_REQUEST,
  },
  {
    title: "specialtyId=2.5",
    input: new URLSearchParams("specialtyId=2.5"),
    expected: INVALID_REQUEST,
  },
  {
    title: "specialtyId=MAX_SAFE_INTEGER + 1",
    input: new URLSearchParams(`specialtyId=${MAX_SAFE_INTEGER_PLUS_1}`),
    expected: INVALID_REQUEST,
  },
  {
    title: "specialtyId=abc",
    input: new URLSearchParams(`specialtyId=abc`),
    expected: INVALID_REQUEST,
  },
  {
    title: "specialtyId=",
    input: new URLSearchParams(`specialtyId=`),
    expected: INVALID_REQUEST,
  },
];

describe("parseDoctorQueryParam", () => {
  it.each(validCases)("accepts $title", ({ input, expected }) => {
    const result = parseDoctorQueryParam(input);
    expect(result).toEqual(expected);
  });

  it.each(invalidCases)("rejects $title", ({ input, expected }) => {
    expect(() => parseDoctorQueryParam(input)).toThrow(expected);
  });
});
