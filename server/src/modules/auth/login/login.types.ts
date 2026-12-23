export interface LoginBody {
  identifier: string;
  password: string;
}

export interface LoginUser {
  id: number;
  fullName: string;
  role: Role;
}

export interface UserWithPasswordHash extends LoginUser {
  passwordHash: string;
}

type Role = "PATIENT" | "DOCTOR" | "ADMIN";
