import { beforeEach, describe, expect, it, vi } from "vitest";
import { login } from "../src/modules/auth/login/login.service";
import { findByIdentifier } from "../src/modules/auth/login/login.repo";
import { createSession } from "../src/modules/auth/session/session.services";
import { ApiError } from "../src/shared/responseHepler/index";
import {
  UserWithPasswordHash,
  LoginResult,
} from "../src/modules/auth/login/login.types";

interface LoginServiceCase {
  title: string;
  identifier: string;
  password: string;
  foundUser: UserWithPasswordHash | null;
  expected: LoginResult | ApiError;
}

vi.mock("../src/modules/auth/login/login.repo", () => ({
  findByIdentifier: vi.fn(),
}));
vi.mock("../src/modules/auth/session/session.services", () => ({
  createSession: vi.fn(),
}));

const INVALID_CREDENTIALS = new ApiError("INVALID_CREDENTIALS");
const DB_QUERY_FAIL = new ApiError("DB_QUERY_FAIL");

const identifierInp = "0912000001";
const passwordInp = "Medicare@123";

const fakedFoundUser: UserWithPasswordHash = {
  id: 32,
  full_name: "Đặng Khánh Trang",
  role: "PATIENT",
  password_hash:
    "b93a21b088d59bf57ea64aab5699c2b4:029fdc3234c8def46381b9fb10710cceacdc02ab25cbcf41c9e3b4aa92eb69cefbb25c8fd852aef66f43c95d6bb4e01b226829ff4b11724363c37788ca58c870",
};

const fakedToken: string = "fake-token";

const loginResult: LoginResult = {
  token: "fake-token",
  user: {
    id: 32,
    full_name: "Đặng Khánh Trang",
    role: "PATIENT",
  },
};

const cases: LoginServiceCase[] = [
  {
    title: "returns a token and a user without the hash",
    identifier: identifierInp,
    password: passwordInp,
    foundUser: fakedFoundUser,
    expected: loginResult,
  },
  {
    title: "wrong password",
    identifier: identifierInp,
    password: "Nhamnhi123",
    foundUser: fakedFoundUser,
    expected: INVALID_CREDENTIALS,
  },
  {
    title: "no user found",
    identifier: "0935555555",
    password: passwordInp,
    foundUser: null,
    expected: INVALID_CREDENTIALS,
  },
  {
    title: "disabled account (doctor or admin)",
    identifier: identifierInp,
    password: passwordInp,
    foundUser: { ...fakedFoundUser, password_hash: "DISABLED" },
    expected: INVALID_CREDENTIALS,
  },
  {
    title: "damaged stored hash",
    identifier: identifierInp,
    password: passwordInp,
    foundUser: { ...fakedFoundUser, password_hash: "abc:123" },
    expected: DB_QUERY_FAIL,
  },
];

describe("login", () => {
  beforeEach(() => vi.resetAllMocks());

  it.each(cases)(
    "$title",
    async ({ identifier, password, foundUser, expected }) => {
      vi.mocked(findByIdentifier).mockResolvedValue(foundUser);
      vi.mocked(createSession).mockResolvedValue(fakedToken);

      if (expected instanceof ApiError) {
        await expect(() => login({ identifier, password })).rejects.toThrow(
          expected,
        );

        expect(createSession).not.toHaveBeenCalled();
      } else {
        const result = await login({
          identifier,
          password,
        });

        expect(result).toEqual(expected);
        expect(findByIdentifier).toHaveBeenCalledWith(identifier);
        expect(createSession).toHaveBeenCalledWith(fakedFoundUser.id);
      }
    },
  );

  it("gives no token when the session cannot be saved", async () => {
    vi.mocked(findByIdentifier).mockResolvedValue(fakedFoundUser);
    vi.mocked(createSession).mockRejectedValue(DB_QUERY_FAIL);

    await expect(
      login({ identifier: identifierInp, password: passwordInp }),
    ).rejects.toThrow(DB_QUERY_FAIL);
  });
});
