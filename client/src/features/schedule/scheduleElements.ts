// ===== FILE 1: scheduleElements.ts =====
// Nhiệm vụ duy nhất của file này: tìm các phần tử HTML của trang schedule.html và đưa cho file chức năng dùng.

export interface ScheduleCalendarElements {
    prevButton: HTMLButtonElement;
    nextButton: HTMLButtonElement;
    monthlabel: HTMLSpanElement;
    dayContainer: HTMLDivElement;
    note: HTMLDivElement;
};

export interface ScheduleElements {
    doctorName: HTMLParagraphElement;
    calendar: ScheduleCalendarElements;
    slotDateLabel: HTMLParagraphElement;
    slotGrid: HTMLDivElement;
    slotButtons: HTMLButtonElement[];
    facilitySelect: HTMLSelectElement;
    visitTypeSelect: HTMLSelectElement;
    reasonInput: HTMLInputElement;
    noteInput: HTMLTextAreaElement;
    backButton: HTMLButtonElement;
    nextButton: HTMLButtonElement;
}

// Hàm tìm 1 phần tử theo selector; nếu không thấy thì báo lỗi rõ ràng
const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error(`Missing required schedule page element: ${selector}`);
    }
    return element;
};

// Hàm gom tất cả phần tử của trang schedule lại thành 1 object
export const getScheduleElements = (): ScheduleElements => ({
    doctorName: requireElement<HTMLParagraphElement>("#summary_doctor-name"),
    calendar: {
        prevButton: requireElement<HTMLButtonElement>("#calendar_prev"),
        nextButton: requireElement<HTMLButtonElement>("#calendar_next"),
        monthlabel: requireElement<HTMLSpanElement>("#calendar_month"),
        dayContainer: requireElement<HTMLDivElement>("#calendar_days"),
        note: requireElement<HTMLDivElement>("#calendar_note"),
    },
    slotDateLabel: requireElement<HTMLParagraphElement>("#slot_date_label"),
    slotGrid: requireElement<HTMLDivElement>("#slot_grid"),
    slotButtons: Array.from(document.querySelectorAll<HTMLButtonElement>("slot_grid .slot")),
    facilitySelect: requireElement<HTMLSelectElement>("#schedule_facility"),
    visitTypeSelect: requireElement<HTMLSelectElement>("#schedule_visit-type"),
    reasonInput: requireElement<HTMLInputElement>("#schedule_reason"),
    noteInput: requireElement<HTMLTextAreaElement>("#schedule_note"),
    backButton: requireElement<HTMLButtonElement>("#schedule_back"),
    nextButton: requireElement<HTMLButtonElement>("#schedule_next"),
});