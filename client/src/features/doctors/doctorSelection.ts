import { DOCTORS, SELECTED_DOCTOR_STORAGE_KEY } from "./doctorData";
import { getDoctorSelectionElements } from "./doctorElements";
import {
    renderDoctorList,
    renderRecentDoctors,
    updateDoctorSelection,
} from "./doctorList";

export function initializeDoctorSelection(): void {
    const elements = getDoctorSelectionElements();
    const storedDoctorId = window.sessionStorage.getItem(SELECTED_DOCTOR_STORAGE_KEY);
    let selectedDoctorId = DOCTORS.some((doctor) => doctor.id === storedDoctorId)
        ? storedDoctorId ?? ""
        : DOCTORS[0]?.id ?? "";
    let selectedSpecialty = "all";

    const render = (): void => {
        renderDoctorList(elements, selectedDoctorId, selectedSpecialty);
    };

    const selectDoctor = (id: string): void => {
        if (!DOCTORS.some((doctor) => doctor.id === id)) {
            return;
        }

        selectedDoctorId = id;
        elements.feedback.textContent = "";
        updateDoctorSelection(elements, selectedDoctorId);
    };

    renderRecentDoctors(elements, selectedDoctorId);
    render();
    updateDoctorSelection(elements, selectedDoctorId);

    elements.searchInput.addEventListener("input", render);
    elements.sortSelect.addEventListener("change", render);

    elements.specialtyFilters.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest<HTMLButtonElement>("[data-specialty]");
        if (!button?.dataset.specialty) {
            return;
        }

        selectedSpecialty = button.dataset.specialty;
        elements.specialtyFilters
            .querySelectorAll<HTMLButtonElement>("[data-specialty]")
            .forEach((filter) => {
                const isActive = filter === button;
                filter.classList.toggle("specialty-filter--active", isActive);
                filter.setAttribute("aria-pressed", String(isActive));
            });
        render();
    });

    elements.doctorList.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest<HTMLButtonElement>(".doctor-select-button");
        const doctorId = button?.closest<HTMLElement>("[data-doctor-id]")?.dataset.doctorId;
        if (doctorId) {
            selectDoctor(doctorId);
        }
    });

    elements.recentDoctorList.addEventListener("click", (event) => {
        if (!(event.target instanceof Element)) {
            return;
        }

        const button = event.target.closest<HTMLButtonElement>("[data-recent-doctor]");
        if (button?.dataset.recentDoctor) {
            selectDoctor(button.dataset.recentDoctor);
        }
    });

    elements.continueButton.addEventListener("click", () => {
        if (!DOCTORS.some((doctor) => doctor.id === selectedDoctorId)) {
            elements.feedback.textContent = "Vui lòng chọn một bác sĩ để tiếp tục.";
            return;
        }

        window.sessionStorage.setItem(SELECTED_DOCTOR_STORAGE_KEY, selectedDoctorId);
        elements.feedback.textContent = "Đã lưu lựa chọn bác sĩ.";
    });
}
