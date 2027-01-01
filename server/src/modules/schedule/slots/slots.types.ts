export interface SlotsListRow {
  scheduleId: number;
  workingDate: string;
  inRange: 1 | 0;
  timeSlotId: number;
  startTime: string;
  endTime: string;
  isAvailable: 1 | 0;
}

export interface SlotData {
  timeSlotId: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface SlotsResponse {
  scheduleId: number;
  workingDate: string;
  slots: SlotData[];
}
