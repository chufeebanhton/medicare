export interface healthRepo {
    checkDatabase(): Promise<boolean>;
}