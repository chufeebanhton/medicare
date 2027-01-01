export function vietnamDate(now: Date = new Date()): string {
  return now.toLocaleDateString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
}

export function vietnamHour(now: Date = new Date()): string {
  return now.toLocaleTimeString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });
}
