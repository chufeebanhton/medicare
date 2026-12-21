export interface token {
    token: string
}

export interface sessionRepo {
    tokenRegister(token: string, user_id: number): Promise<string>;
    tokenGetter(token: string): Promise<string>;
    revokeToken(token: string): Promise<string>;
}

// tokenRegister
// getToken
// revokeToken