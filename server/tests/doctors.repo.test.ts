import { describe, it, expect, vi } from "vitest";
import { findDoctors } from "../src/modules/doctors/doctors.repo";
import type {
  DoctorQueryParam,
  DoctorsList,
  DoctorDataRow,
} from "../src/modules/doctors/doctors.types";
import { ApiError } from "../src/shared/responseHepler/index";

interface Case {
  title: string;
  params: DoctorQueryParam;
  listRows: DoctorDataRow[] | ApiError;
  countRows: { total: bigint }[] | ApiError;
  expectedTotal: number;
  expectedListValues: unknown[];
  expectedCountValues: unknown[];
}

type Db = Parameters<typeof findDoctors>[1];

const an: DoctorDataRow = {
  id: 1,
  fullName: "An",
  degree: "BS",
  practicingSince: 2015,
  specialty: "Nhi",
  consultationFee: 150000,
  hospitalName: "Bệnh viện MediCare Quận 1",
  nearestSlot: "2026-12-31T08:00:00+07:00",
};
const chi: DoctorDataRow = { ...an, id: 3, fullName: "Chi", nearestSlot: null };
const base: DoctorQueryParam = {
  page: 1,
  limit: 10,
  name: undefined,
  hospitalId: undefined,
  specialtyId: undefined,
  sort: "default",
};

const validCases: Case[] = [
  {
    title: "no filters",
    params: base,
    listRows: [an, chi],
    countRows: [{ total: 2n }],
    expectedTotal: 2,
    expectedListValues: [10, 0],
    expectedCountValues: [],
  },
  {
    title: "page 3, limit 2 skips 4 rows",
    params: { ...base, page: 3, limit: 2 },
    listRows: [chi],
    countRows: [{ total: 5n }],
    expectedTotal: 5,
    expectedListValues: [2, 4],
    expectedCountValues: [],
  },
  {
    title: "specialty filter",
    params: { ...base, specialtyId: 1 },
    listRows: [an],
    countRows: [{ total: 1n }],
    expectedTotal: 1,
    expectedListValues: [1, 10, 0],
    expectedCountValues: [1],
  },
  {
    title: "name filter",
    params: { ...base, name: "An" },
    listRows: [an],
    countRows: [{ total: 1n }],
    expectedTotal: 1,
    expectedListValues: ["%An%", 10, 0],
    expectedCountValues: ["%An%"],
  },
  {
    title: "both filters, specialty first",
    params: { ...base, specialtyId: 1, name: "An" },
    listRows: [an],
    countRows: [{ total: 1n }],
    expectedTotal: 1,
    expectedListValues: [1, "%An%", 10, 0],
    expectedCountValues: [1, "%An%"],
  },
  {
    title: "escapes %, _ and backslash",
    params: { ...base, name: "50%_\\" },
    listRows: [],
    countRows: [{ total: 0n }],
    expectedTotal: 0,
    expectedListValues: ["%50\\%\\_\\\\%", 10, 0],
    expectedCountValues: ["%50\\%\\_\\\\%"],
  },
];

const fakeParams = (params: string) =>
  ({ params: { params } }) as unknown as DoctorQueryParam;

const down = new Error("db down");
const errorCases = [
  { title: "list query fails", query: vi.fn().mockRejectedValueOnce(down) },
  {
    title: "count query fails",
    query: vi.fn().mockResolvedValueOnce([]).mockRejectedValueOnce(down),
  },
  { title: "database is down", query: vi.fn().mockRejectedValue(down) },
];

describe("findDoctors", () => {
  it.each(validCases)(
    "accepts $title",
    async ({
      params,
      listRows,
      countRows,
      expectedTotal,
      expectedListValues,
      expectedCountValues,
    }) => {
      const query = vi
        .fn()
        .mockResolvedValueOnce(listRows)
        .mockResolvedValueOnce(countRows);
      const fakeDb = { withConnection: query } as unknown as Db;

      const result = await findDoctors(params, fakeDb);

      expect(result.doctors).toEqual(listRows);
      expect(result.total).toBe(expectedTotal);
      expect(query.mock.calls[0][1].slice(3)).toEqual(expectedListValues);
      expect(query.mock.calls[1][1]).toEqual(expectedCountValues);
    },
  );

  it.each(errorCases)("throws DB_QUERY_FAIL when $title", async ({ query }) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    const fakeDb = { withConnection: query } as unknown as Db;

    await expect(findDoctors(base, fakeDb)).rejects.toThrow("DB_QUERY_FAIL");

    log.mockRestore();
  });
});
