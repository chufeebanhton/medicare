import { SlotsResponse, SlotData } from "./slots.types.js";
import { findSlots } from "./slots.repo.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

export async function listSlots(scheduleId: number): Promise<SlotsResponse> {
  const data = await findSlots(scheduleId);
  if (data.length === 0) {
    throw new ApiError("SLOTS_NOT_FOUND");
  }
  const scheduleIdColumn = data[0].scheduleId;
  const workingDate = data[0].workingDate;

  const validData = data.filter((d) => d.timeSlotId !== null);

  if (!Boolean(data[0].inRange)) {
    throw new ApiError("SLOTS_NOT_IN_RANGE");
  }

  const slots: SlotData[] = validData.map((d) => ({
    timeSlotId: d.timeSlotId,
    startTime: d.startTime,
    endTime: d.endTime,
    isAvailable: Boolean(d.isAvailable),
  }));

  const response: SlotsResponse = {
    scheduleId: scheduleIdColumn,
    workingDate,
    slots,
  };

  return response;
}
