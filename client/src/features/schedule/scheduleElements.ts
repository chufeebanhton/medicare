// File này chỉ phụ trách tìm và gom các phần tử HTML của trang Schedule.
export interface ScheduleCalendarElements {
    prevButton: HTMLButtonElement;
    nextButton: HTMLButtonElement;
    monthLabel: HTMLSpanElement;
    dayContainer: HTMLDivElement;
    note: HTMLParagraphElement;
}

export interface ScheduleElements {
    doctorName: HTMLParagraphElement;
    calendar: ScheduleCalendarElements;
    slotDateLabel: HTMLParagraphElement;
    slotGrid: HTMLDivElement;
    facilitySelect: HTMLSelectElement;
    visitTypeSelect: HTMLSelectElement;
    reasonInput: HTMLInputElement;
    noteInput: HTMLTextAreaElement;
    backButton: HTMLButtonElement;
    nextButton: HTMLButtonElement;
    statusMessage: HTMLParagraphElement;
}

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error (`Missing required schedule page elements: ${selector}`);
    }
    return element;
};

export const getScheduleElements = (): ScheduleElements => ({
    doctorName: requireElement<HTMLParagraphElement>("#summary_doctor_name"),
    calendar: {
        prevButton: requireElement<HTMLButtonElement>("#calendar_prev"),
        nextButton: requireElement<HTMLButtonElement>("#calendar_next"),
        monthLabel: requireElement<HTMLSpanElement>("#calendar_month"),
        dayContainer: requireElement<HTMLDivElement>("#calendar_days"),
        note: requireElement<HTMLParagraphElement>("#calendar_note"),
    },
    slotDateLabel: requireElement<HTMLParagraphElement>("#slot_date_label"),
    slotGrid: requireElement<HTMLDivElement>("#slot_grid"),
    facilitySelect: requireElement<HTMLSelectElement>("#schedule_facility"),
    visitTypeSelect: requireElement<HTMLSelectElement>("#schedule_visit_type"),
    reasonInput: requireElement<HTMLInputElement>("#schedule_reason"),
    noteInput: requireElement<HTMLTextAreaElement>("#schedule_note"),
    backButton: requireElement<HTMLButtonElement>("#schedule_back"),
    nextButton: requireElement<HTMLButtonElement>("#schedule_next"),
    statusMessage: requireElement<HTMLParagraphElement>("#schedule_status"),
});