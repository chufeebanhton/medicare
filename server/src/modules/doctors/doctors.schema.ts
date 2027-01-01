import { ApiError } from "../../shared/responseHepler/index.js";
import type { DoctorQueryParam, DoctorSort } from "./doctors.types.js";

function parseDoctorQueryString(value: string | null): string | undefined {
  if (value === null) {
    return;
  }
  const trimValue = value.trim();
  if (trimValue === "") {
    return;
  }
  return trimValue;
}

export function parseDoctorQueryNumber(
  value: string | null,
  min: number,
  max: number,
): number | undefined {
  if (value === null) {
    return;
  }
  
  const numberValue = Number(value);
  if (!Number.isSafeInteger(numberValue)) {
    throw new ApiError("INVALID_REQUEST");
  }

  if (numberValue < min || numberValue > max) {
    throw new ApiError("INVALID_REQUEST");
  }

  return numberValue;
}

export function parseDoctorQueryParam(
  param: URLSearchParams,
): DoctorQueryParam {
  const DEFAULT_PAGE_NUMBER = 1;
  const DEFAULT_LIMIT_NUMBER = 10;

  const pageParam = param.get("page");
  const limitParam = param.get("limit");
  const nameParam = param.get("name");
  const specialtyIdParam = param.get("specialtyId");
  const hospitalIdParam = param.get("hospitalId");
  const sortParam = param.get("sort");

  const page: number =
    parseDoctorQueryNumber(pageParam, 1, Number.MAX_SAFE_INTEGER) ??
    DEFAULT_PAGE_NUMBER;
  const limit: number =
    parseDoctorQueryNumber(limitParam, 1, 100) ?? DEFAULT_LIMIT_NUMBER;
  const name: string | undefined = parseDoctorQueryString(nameParam);
  const specialtyId: number | undefined = parseDoctorQueryNumber(
    specialtyIdParam,
    1,
    Number.MAX_SAFE_INTEGER,
  );
  const hospitalId: number | undefined = parseDoctorQueryNumber(
    hospitalIdParam,
    1,
    Number.MAX_SAFE_INTEGER
  );

  const validSortValues: DoctorSort[] = ["default", "price_asc", "price_desc"];
  if (sortParam !== null && !validSortValues.includes(sortParam as DoctorSort)) {
    throw new ApiError("INVALID_REQUEST");
  }
  const sort: DoctorSort = (sortParam as DoctorSort | null) ?? "default";

  const result: DoctorQueryParam = {
    page,
    limit,
    name,
    specialtyId,
    hospitalId,
    sort,
  };

  return result;
}
