import { getHospital, type Hospital } from "./hospital.repo.js";

export async function wdService(value: string): Promise<Hospital[]> {
    return await getHospital(value);
}
