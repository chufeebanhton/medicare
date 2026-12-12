
export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    fullName: string;
    email: string;
    password: string;
}

export interface AuthUser {
    id: number;
    fullName: string;
    email: string;
}

export interface AuthRecord {
    id: number;
    fullName: string;
    email: string;
    passwordHash: string;
}

export interface AuthResult {
    user: AuthUser;
    accessToken: string | null;
}
