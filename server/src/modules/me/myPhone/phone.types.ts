import type { MeData } from "../me/index.js"

// data của GET /auth/me/phone: số đầy đủ, luôn có
export type MyPhoneData = Pick<MeData, "phone">;