import { DoctorApiError, getDoctors } from "../apis/doctorAPI";
import type { DoctorElements } from "../doctorElement";
import type { DoctorPageState } from "../state/doctorPageState";
import { DOCTORS_PER_PAGE, updateDoctorPagination } from "../utils/doctorPagination";
import { setDoctorStatus } from "../utils/doctorStatus";
import { renderDoctors } from "../components/doctorList";

export const loadDoctors = async (
    elements: DoctorElements,
    state: DoctorPageState,
): Promise<void> => {
    setDoctorStatus(elements, "Đang tải danh sách bác sĩ...");
    elements.retryButton.hidden = true;

    try {
        const response = await getDoctors(
            state.page,
            DOCTORS_PER_PAGE,
            state.name,
            state.hospitalId,
            state.specialtyId,
            state.sort,
        );
        state.doctors = response.data;
        state.total = response.meta.total;
        renderDoctors(elements, state);
        updateDoctorPagination(elements, state);
    } catch (error) {
        if (error instanceof DoctorApiError && error.status === 401) {
            window.location.href = "auth.html";
            return;
        }

        setDoctorStatus(elements, "Không thể tải danh sách bác sĩ, vui lòng thử lại.", true);
        elements.retryButton.hidden = false;
    }
};
