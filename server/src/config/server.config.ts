export interface ServerConfig {
  readonly port: number;
  readonly nodeEnv: "development" | "production" | "test";
  readonly isProduction: boolean;
  readonly otpDebugEnabled: boolean;
  readonly sessionCookieName: string;
  readonly sessionTtlSeconds: number;
  readonly otpTtlSeconds: number;
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const nodeEnv =
  process.env.NODE_ENV === "production" || process.env.NODE_ENV === "test"
    ? process.env.NODE_ENV
    : "development";

export const serverConfig: ServerConfig = Object.freeze({
  port: parsePositiveInt(process.env.PORT, 3000),
  nodeEnv,
  isProduction: nodeEnv === "production",
  otpDebugEnabled:
    nodeEnv !== "production" && process.env.OTP_DEBUG_ENABLED === "true",
  sessionCookieName:
    process.env.SESSION_COOKIE_NAME?.trim() || "medicare_session",
  sessionTtlSeconds: parsePositiveInt(process.env.SESSION_TTL_SECONDS, 86400),
  otpTtlSeconds: parsePositiveInt(process.env.OTP_TTL_SECONDS, 300),
});