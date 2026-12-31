export const toDateText = (date: Date): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

export const toDate = (dateText: string): Date => {
    const [year, month, day] = dateText.split("-").map(Number);
    return new Date(year, month - 1, day);
};

export const formatDate = (dateText: string): string => dateText.split("-").reverse().join("/");

export const getTodayInVietnam = (): string =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

export const addMonthsClamped = (date: Date, months: number): Date => {
    const result = new Date(date.getFullYear(), date.getMonth() + months, 1);
    const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
    result.setDate(Math.min(date.getDate(), lastDay));
    return result;
};
