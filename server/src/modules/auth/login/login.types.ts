export interface LoginBody {
  identifier: string;
  password: string;
}

export interface LoginUser {
  id: number;
  full_name: string;
  role: Role;
}

export interface UserWithPasswordHash extends LoginUser {
  password_hash: string;
}

export interface LoginResult {
  token: string;
  user: LoginUser;
}

type Role = "PATIENT" | "DOCTOR" | "ADMIN";
