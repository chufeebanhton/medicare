export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    fullName: string;
    email: string;
    password: string;
    phoneNumber: string;
    gender: Gender;
    dateOfBirth: string;
}

export type Gender = "MALE" | "FEMALE" | "OTHER";

export interface AuthRecord {
    id: number;
    fullName: string;
    email: string;
    passwordHash: string;
    phoneNumber: string;
    gender: Gender;
    dateOfBirth: string;
}

export interface AuthUser {
    id: number;
    fullName: string;
    email: string;
    phoneNumber: string;
    gender: Gender;
    dateOfBirth: string;

}

export interface AuthResult {
    user: AuthUser;
    accessToken: string;
}
