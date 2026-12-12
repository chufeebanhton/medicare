export interface DoctorSelectionElements {
    recentDoctorList: HTMLDivElement;
    searchInput: HTMLInputElement;
    sortSelect: HTMLSelectElement;
    specialtyFilters: HTMLDivElement;
    doctorList: HTMLDivElement;
    emptyState: HTMLParagraphElement;
    selectedDoctorLabel: HTMLParagraphElement;
    continueButton: HTMLButtonElement;
    feedback: HTMLParagraphElement;
}

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error(`Missing required doctor selection element: ${selector}`);
    }

    return element;
};

export const getDoctorSelectionElements = (): DoctorSelectionElements => ({
    recentDoctorList: requireElement<HTMLDivElement>("#recent-doctor-list"),
    searchInput: requireElement<HTMLInputElement>("#doctor-search-input"),
    sortSelect: requireElement<HTMLSelectElement>("#doctor-sort-select"),
    specialtyFilters: requireElement<HTMLDivElement>("#specialty-filter-select"),
    doctorList: requireElement<HTMLDivElement>("#doctor-list"),
    emptyState: requireElement<HTMLParagraphElement>("#doctor-empty-state"),
    selectedDoctorLabel: requireElement<HTMLParagraphElement>("#selected-doctor-label"),
    continueButton: requireElement<HTMLButtonElement>("#continue-doctor-selection"),
    feedback: requireElement<HTMLParagraphElement>("#doctor-feedback"),
});
