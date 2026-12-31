import { getSpecialties, type Specialty } from "./apis/specialties";
import type { DoctorElements } from "./doctorElement";
import { renderSpecialtyChips } from "./components/specialties";
import { loadDoctors } from "./services/loadDoctors";
import { createDoctorPageState } from "./state/doctorPageState";
import { setDoctorStatus } from "./utils/doctorStatus";
import { getDoctorPageFromUrl, updateDoctorPageUrl } from "./utils/doctorUrl";
import { DOCTORS_PER_PAGE } from "./utils/doctorPagination";

export const initializeDoctor = (elements: DoctorElements): void => {
    const state = createDoctorPageState(getDoctorPageFromUrl());

    getSpecialties()
        .then((specialties: Specialty[]) => {
            renderSpecialtyChips(elements.specialtyChipsContainer, specialties, "");
        })
        .catch((error) => {
            console.error("Không thể tải danh sách chuyên khoa:", error);
            setDoctorStatus(elements, "Không thể tải danh sách chuyên khoa.", true);
        });

    elements.previousButton.addEventListener("click", () => {
        if (state.page <= 1) return;
        state.page -= 1;
        updateDoctorPageUrl(state.page);
        void loadDoctors(elements, state);
    });

    elements.nextPageButton.addEventListener("click", () => {
        if (state.page >= Math.ceil(state.total / DOCTORS_PER_PAGE)) return;
        state.page += 1;
        updateDoctorPageUrl(state.page);
        void loadDoctors(elements, state);
    });

    elements.retryButton.addEventListener("click", () => void loadDoctors(elements, state));
    elements.backButton.addEventListener("click", () => {
        window.location.href = "auth.html";
    });
    elements.nextButton.addEventListener("click", () => {
        if (state.selectedDoctorId !== null) {
            window.location.href = `schedule.html?doctorId=${state.selectedDoctorId}`;
        }
    });

    window.addEventListener("popstate", () => {
        state.page = getDoctorPageFromUrl();
        void loadDoctors(elements, state);
    });

    void loadDoctors(elements, state);
};
