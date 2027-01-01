import type { ScheduleDate } from "../types/schedule";
import { toDate, toDateText } from "../utils/scheduleDate";

interface CalendarElements {
    days: HTMLElement;
    monthLabel: HTMLElement;
    previousMonth: HTMLButtonElement;
    nextMonth: HTMLButtonElement;
}

interface CalendarOptions {
    today: string;
    maxDate: string;
    selectedDate: string;
    showMonth: Date;
    workingDays: ScheduleDate[];
    onSelectDate: (date: string) => void;
}

// Demo handler cho từng nút ngày: alert scheduleId của ngày đó rồi tiếp tục
// gọi callback chọn ngày. Sau này có thể thay alert bằng lời gọi service/API.
const handleCalendarDayClick = (
    date: string,
    scheduleId: number | null,
    onSelectDate: (date: string) => void,
): void => {
    window.alert(String(scheduleId));
    onSelectDate(date);
};

export const renderCalendar = (elements: CalendarElements, options: CalendarOptions): void => {
    const year = options.showMonth.getFullYear();
    const month = options.showMonth.getMonth();
    const emptyCount = new Date(year, month, 1).getDay();
    const dayCount = new Date(year, month + 1, 0).getDate();
    const workingDayByDate = new Map(options.workingDays.map((day) => [day.date, day]));
    const emptyCells = Array.from({ length: emptyCount }, () => document.createElement("span"));

    const dayButtons = Array.from({ length: dayCount }, (_, index) => {
        const dateText = toDateText(new Date(year, month, index + 1));
        const workingDay = workingDayByDate.get(dateText);
        const status = workingDay?.status;
        const scheduleId = workingDay?.scheduleId ?? null;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar__day";
        button.textContent = String(index + 1);
        button.disabled = dateText < options.today || dateText > options.maxDate || !status || status === "OFF" || status === "FULL";
        button.classList.toggle("calendar__day--disabled", button.disabled);
        button.classList.toggle("calendar__day--selected", dateText === options.selectedDate);
        button.classList.toggle("calendar__day--full", status === "FULL");
        button.dataset.scheduleStatus = status ?? "OFF";
        button.addEventListener("click", () => {
            handleCalendarDayClick(dateText, scheduleId, options.onSelectDate);
        });
        return button;
    });

    elements.days.replaceChildren(...emptyCells, ...dayButtons);
    elements.monthLabel.textContent = `Tháng ${month + 1}, ${year}`;
    elements.previousMonth.disabled = toDateText(options.showMonth) <= toDateText(new Date(toDate(options.today).getFullYear(), toDate(options.today).getMonth(), 1));
    elements.nextMonth.disabled = toDateText(new Date(year, month + 1, 1)) > options.maxDate;
};
