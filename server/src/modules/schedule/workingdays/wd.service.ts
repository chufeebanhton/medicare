import { wdRepo, type WorkingDateRow } from "./wd.repo.js";

export async function wdService(doctorId: number): Promise<WorkingDateRow[]> {
    return await wdRepo(doctorId);
}
