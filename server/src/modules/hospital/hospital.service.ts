import { getHospitals } from "./hospital.repo.js";
import type { Hospital } from "./hospital.types.js";

export async function hospitalService(value?: string): Promise<Hospital[]> {
    return getHospitals(value);
}
