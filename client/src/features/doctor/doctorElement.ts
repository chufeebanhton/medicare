// File này chỉ phụ trách tìm và gom các phần tử HTML của trang Doctor.
export interface DoctorElements {
    searchInput: HTMLInputElement;
    hospitalSelect: HTMLSelectElement;
    sortSelect: HTMLSelectElement;
    doctorGrid: HTMLDivElement;
    statusMessage: HTMLParagraphElement;
    retryButton: HTMLButtonElement;
    pageLabel: HTMLElement;
    previousButton: HTMLButtonElement;
    nextPageButton: HTMLButtonElement;
    selectedDoctorName: HTMLElement;
    selectedDoctorNote: HTMLElement;
    backButton: HTMLButtonElement;
    nextButton: HTMLButtonElement;
    specialtyChipsContainer: HTMLDivElement;
}

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) throw new Error(`Missing required doctor page element: ${selector}`);
    return element;
};

export const getDoctorElements = (): DoctorElements => ({
    searchInput: requireElement<HTMLInputElement>("#doctor_search"),
    hospitalSelect: requireElement<HTMLSelectElement>("#doctor_hospital"),
    sortSelect: requireElement<HTMLSelectElement>("#doctor_sort"),
    doctorGrid: requireElement<HTMLDivElement>("#doctor_grid"),
    statusMessage: requireElement<HTMLParagraphElement>("#doctor_status"),
    retryButton: requireElement<HTMLButtonElement>("#doctor_retry"),
    pageLabel: requireElement<HTMLElement>("#doctor_page_label"),
    previousButton: requireElement<HTMLButtonElement>("#doctor_previous"),
    nextPageButton: requireElement<HTMLButtonElement>("#doctor_next_page"),
    selectedDoctorName: requireElement<HTMLElement>("#selected_doctor_name"),
    selectedDoctorNote: requireElement<HTMLElement>("#selected_doctor_note"),
    backButton: requireElement<HTMLButtonElement>("#doctor_back"),
    nextButton: requireElement<HTMLButtonElement>("#doctor_next"),
    specialtyChipsContainer: requireElement<HTMLDivElement>("#specialty_chips") 
});
