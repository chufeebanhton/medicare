export interface CalendarElements {
    datePicker: HTMLDivElement;
    birthDateInput: HTMLInputElement;
    birthDateValue: HTMLInputElement;
    popup: HTMLDivElement;
    trigger: HTMLButtonElement;
    monthLabel: HTMLElement;
    yearSelect: HTMLSelectElement;
    daysContainer: HTMLDivElement;
    previousMonthButton: HTMLButtonElement;
    nextMonthButton: HTMLButtonElement;
}

export interface CalendarController {
    close: () => void;
}

const MONTH_NAMES = [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
];

const toIsoDate = (date: Date): string => {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
};

const parseIsoDate = (value: string): Date | null => {
    if (!value) {
        return null;
    }

    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
};

export const initializeCalendar = (elements: CalendarElements): CalendarController => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();

    for (let year = 1900; year <= today.getFullYear(); year += 1) {
        const option = document.createElement("option");
        option.value = String(year);
        option.textContent = String(year);
        elements.yearSelect.append(option);
    }

    const close = (): void => {
        elements.popup.hidden = true;
        elements.birthDateInput.setAttribute("aria-expanded", "false");
        elements.trigger.setAttribute("aria-expanded", "false");
    };

    const updateCalendar = (): void => {
        elements.monthLabel.textContent = MONTH_NAMES[viewMonth];
        elements.yearSelect.value = String(viewYear);
        elements.daysContainer.replaceChildren();

        const firstDay = new Date(viewYear, viewMonth, 1);
        const mondayFirstOffset = (firstDay.getDay() + 6) % 7;
        const gridStart = new Date(viewYear, viewMonth, 1 - mondayFirstOffset);
        const selectedDate = parseIsoDate(elements.birthDateValue.value);

        for (let index = 0; index < 42; index += 1) {
            const date = new Date(gridStart);
            date.setDate(gridStart.getDate() + index);

            const dayButton = document.createElement("button");
            dayButton.className = "calendar-day";
            dayButton.type = "button";
            dayButton.textContent = String(date.getDate());
            dayButton.setAttribute(
                "aria-label",
                `${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`,
            );
            dayButton.setAttribute(
                "aria-pressed",
                String(selectedDate !== null && toIsoDate(date) === toIsoDate(selectedDate)),
            );

            if (date.getMonth() !== viewMonth) {
                dayButton.classList.add("calendar-day--outside");
            }

            if (toIsoDate(date) === toIsoDate(today)) {
                dayButton.classList.add("calendar-day--today");
            }

            if (selectedDate !== null && toIsoDate(date) === toIsoDate(selectedDate)) {
                dayButton.classList.add("calendar-day--selected");
            }

            if (date > today) {
                dayButton.disabled = true;
            }

            dayButton.addEventListener("click", () => {
                const month = String(date.getMonth() + 1).padStart(2, "0");
                const day = String(date.getDate()).padStart(2, "0");
                elements.birthDateInput.value = `${day}/${month}/${date.getFullYear()}`;
                elements.birthDateValue.value = toIsoDate(date);
                close();
                elements.birthDateInput.dispatchEvent(new Event("change", { bubbles: true }));
            });

            elements.daysContainer.append(dayButton);
        }

        elements.previousMonthButton.disabled = viewYear === 1900 && viewMonth === 0;
        elements.nextMonthButton.disabled =
            viewYear === today.getFullYear() && viewMonth === today.getMonth();
    };

    const open = (): void => {
        const selectedDate = parseIsoDate(elements.birthDateValue.value);
        viewYear = selectedDate?.getFullYear() ?? today.getFullYear();
        viewMonth = selectedDate?.getMonth() ?? today.getMonth();
        updateCalendar();
        elements.popup.hidden = false;
        elements.birthDateInput.setAttribute("aria-expanded", "true");
        elements.trigger.setAttribute("aria-expanded", "true");
    };

    elements.trigger.addEventListener("click", () => {
        if (elements.popup.hidden) {
            open();
        } else {
            close();
        }
    });

    elements.birthDateInput.addEventListener("click", open);
    elements.birthDateInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === "ArrowDown" || event.key === " ") {
            event.preventDefault();
            open();
        }
    });

    elements.previousMonthButton.addEventListener("click", () => {
        if (viewMonth === 0) {
            viewYear -= 1;
            viewMonth = 11;
        } else {
            viewMonth -= 1;
        }
        updateCalendar();
    });

    elements.nextMonthButton.addEventListener("click", () => {
        if (viewMonth === 11) {
            viewYear += 1;
            viewMonth = 0;
        } else {
            viewMonth += 1;
        }
        updateCalendar();
    });

    elements.yearSelect.addEventListener("change", () => {
        viewYear = Number(elements.yearSelect.value);
        if (viewYear === today.getFullYear() && viewMonth > today.getMonth()) {
            viewMonth = today.getMonth();
        }
        updateCalendar();
    });

    elements.popup.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            close();
            elements.birthDateInput.focus();
        }
    });

    document.addEventListener("pointerdown", (event) => {
        if (event.target instanceof Node && !elements.datePicker.contains(event.target)) {
            close();
        }
    });

    return { close };
};
