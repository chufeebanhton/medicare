export interface WorkingDaysData {
  date: string;
  status: WorkingDayStatus;
  scheduleId: number | null;
}

type WorkingDayStatus = "AVAILABLE" | "OFF" | "FULL";
