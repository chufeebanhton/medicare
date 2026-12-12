import { scryptSync } from "node:crypto";

import type { AuthRecord } from "../../../modules/auth/auth.types.js";

function createPasswordHash(password: string): string {
  const salt = "medicare-mock-salt";
  const hash = scryptSync(password, salt, 64).toString("hex");

  return `${salt}:${hash}`;
}

export const mockAuthRecords: AuthRecord[] = [
  {
    id: 1,
    fullName: "Nguyen Van A",
    email: "patient@medicare.local",
    passwordHash: createPasswordHash("secret123"),
    phoneNumber: "0901234567",
    gender: "MALE",
    dateOfBirth: "1997-04-12",
  },
];
