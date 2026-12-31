import type { Doctor } from "../apis/doctorAPI";
import type { DoctorElements } from "../doctorElement";
import type { DoctorPageState } from "../state/doctorPageState";
import { setDoctorStatus } from "../utils/doctorStatus";
import { createDoctorCard } from "./doctorCard";

const SELECTED_DOCTOR_KEY = "selected_doctor";

export const renderDoctors = (elements: DoctorElements, state: DoctorPageState): void => {
    elements.doctorGrid.replaceChildren();

    if (state.doctors.length === 0) {
        setDoctorStatus(elements, "Không tìm thấy bác sĩ nào ở trang này.");
        return;
    }

    setDoctorStatus(elements, "");
    const cards = state.doctors.map((doctor) =>
        createDoctorCard(doctor, state.selectedDoctorId, (selectedDoctor: Doctor) => {
            state.selectedDoctorId = selectedDoctor.id;
            window.localStorage.setItem(SELECTED_DOCTOR_KEY, JSON.stringify(selectedDoctor));
            renderDoctors(elements, state);
            elements.selectedDoctorName.textContent = `BS. ${selectedDoctor.fullName}`;
            elements.selectedDoctorNote.textContent = selectedDoctor.specialty;
            elements.nextButton.disabled = false;
        }),
    );
    elements.doctorGrid.append(...cards);
};
