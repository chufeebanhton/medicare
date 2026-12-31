import { getSpecialties, type Specialty } from "./apis/specialties";
import { getHospitals } from "./apis/hospitalAPI";
import type { DoctorElements } from "./doctorElement";
import { renderHospitalOptions } from "./components/hospitals";
import { renderSpecialtyChips } from "./components/specialties";
import { loadDoctors } from "./services/loadDoctors";
import { createDoctorPageState } from "./state/doctorPageState";
import { getSelectedDoctor } from "./state/selectedDoctor";
import { setDoctorStatus } from "./utils/doctorStatus";
import { bindDoctorSearch } from "./utils/doctorSearch";
import {
    getDoctorNameFromUrl,
    getDoctorPageFromUrl,
    updateDoctorPageUrl,
    updateDoctorSearchUrl,
} from "./utils/doctorUrl";
import { DOCTORS_PER_PAGE } from "./utils/doctorPagination";

export const initializeDoctor = (elements: DoctorElements): void => {
    const initialName = getDoctorNameFromUrl();
    const state = createDoctorPageState(getDoctorPageFromUrl(), initialName);
    elements.searchInput.value = initialName;
    const selectedDoctor = getSelectedDoctor();
    const selectedDoctorIdFromUrl = Number(new URLSearchParams(window.location.search).get("doctorId"));
    state.selectedDoctorId = Number.isInteger(selectedDoctorIdFromUrl) && selectedDoctorIdFromUrl > 0
        ? selectedDoctorIdFromUrl
        : selectedDoctor?.id ?? null;

    if (selectedDoctor?.id === state.selectedDoctorId) {
        elements.selectedDoctorName.textContent = `BS. ${selectedDoctor.fullName}`;
        elements.selectedDoctorNote.textContent = selectedDoctor.specialty;
        elements.nextButton.disabled = false;
    }

    getSpecialties()
        .then((specialties: Specialty[]) => {
            renderSpecialtyChips(elements.specialtyChipsContainer, specialties, "");
        })
        .catch((error) => {
            console.error("Không thể tải danh sách chuyên khoa:", error);
            setDoctorStatus(elements, "Không thể tải danh sách chuyên khoa.", true);
        });

    getHospitals()
        .then((hospitals) => renderHospitalOptions(elements.hospitalSelect, hospitals))
        .catch((error) => {
            console.error("Không thể tải danh sách cơ sở y tế:", error);
        });

    bindDoctorSearch(elements.searchInput, (name) => {
        if (name === state.name) return;
        state.name = name;
        state.page = 1;
        updateDoctorSearchUrl(state.page, state.name);
        void loadDoctors(elements, state);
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
            const params = new URLSearchParams({
                doctorId: String(state.selectedDoctorId),
                returnPage: String(state.page),
            });
            window.location.href = `schedule.html?${params.toString()}`;
        }
    });

    window.addEventListener("popstate", () => {
        state.page = getDoctorPageFromUrl();
        state.name = getDoctorNameFromUrl();
        elements.searchInput.value = state.name;
        void loadDoctors(elements, state);
    });

    void loadDoctors(elements, state);
};
