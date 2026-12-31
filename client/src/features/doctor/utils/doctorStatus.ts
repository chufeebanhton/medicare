import type { DoctorElements } from "../doctorElement";

export const setDoctorStatus = (
    elements: DoctorElements,
    message: string,
    isError = false,
): void => {
    elements.statusMessage.textContent = message;
    elements.statusMessage.hidden = message === "";
    elements.statusMessage.classList.toggle("doctor-status--error", isError);
};
