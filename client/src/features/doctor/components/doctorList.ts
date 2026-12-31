import type { Doctor } from "../apis/doctorAPI";
import type { DoctorElements } from "../doctorElement";
import type { DoctorPageState } from "../state/doctorPageState";
import { saveSelectedDoctor } from "../state/selectedDoctor";
import { setDoctorStatus } from "../utils/doctorStatus";
import { createDoctorCard } from "./doctorCard";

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
            saveSelectedDoctor(selectedDoctor);
            renderDoctors(elements, state);
            elements.selectedDoctorName.textContent = `BS. ${selectedDoctor.fullName}`;
            elements.selectedDoctorNote.textContent = selectedDoctor.specialty;
            elements.nextButton.disabled = false;
        }),
    );
    elements.doctorGrid.append(...cards);
};
