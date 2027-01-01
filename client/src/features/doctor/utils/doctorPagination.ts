import type { DoctorElements } from "../doctorElement";
import type { DoctorPageState } from "../state/doctorPageState";

export const DOCTORS_PER_PAGE = 4;

export const updateDoctorPagination = (
    elements: DoctorElements,
    state: DoctorPageState,
): void => {
    const totalPages = Math.ceil(state.total / DOCTORS_PER_PAGE);
    elements.pageLabel.textContent = `Trang ${state.page} / ${Math.max(totalPages, 1)}`;
    elements.previousButton.disabled = state.page <= 1;
    elements.nextPageButton.disabled = totalPages === 0 || state.page >= totalPages;
};
