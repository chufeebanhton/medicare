import type { ConfirmPreview } from "../types/confirmPreview";

interface ScheduleSummaryElements {
    doctor: HTMLElement;
    specialty: HTMLElement;
    date: HTMLElement;
    time: HTMLElement;
    facility: HTMLElement;
    visitType: HTMLElement;
    reason: HTMLElement;
    fee: HTMLElement;
}

const requireElement = (id: string): HTMLElement => {
    const element = document.getElementById(id);
    if (!element) throw new Error(`Missing confirmation schedule element: #${id}`);
    return element;
};

const getScheduleSummaryElements = (): ScheduleSummaryElements => ({
    doctor: requireElement("confirm_doctor"),
    specialty: requireElement("confirm_specialty"),
    date: requireElement("confirm_date"),
    time: requireElement("confirm_time"),
    facility: requireElement("confirm_facility"),
    visitType: requireElement("confirm_visit_type"),
    reason: requireElement("confirm_reason"),
    fee: requireElement("confirm_fee"),
});

export const renderScheduleSummary = (preview: ConfirmPreview): void => {
    const elements = getScheduleSummaryElements();
    elements.doctor.textContent = preview.doctor;
    elements.specialty.textContent = preview.specialty;
    elements.date.textContent = preview.date;
    elements.time.textContent = preview.time;
    elements.facility.textContent = preview.facility;
    elements.visitType.textContent = preview.visitType;
    elements.reason.textContent = preview.reason;
    elements.fee.textContent = preview.fee;
};
