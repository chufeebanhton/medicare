import type { DoctorState } from "../state/doctor.state";
import type { ScheduleElements } from "../scheduleElement";

// Hiển thị tóm tắt bác sĩ mà không phụ thuộc vào luồng tải ngày và khung giờ.
export const renderDoctorSummary = (
    elements: ScheduleElements,
    doctor: DoctorState | null,
    doctorId: number,
): void => {
    const isSelectedDoctor = doctor?.id === doctorId;
    const facilityName = isSelectedDoctor ? doctor.hospitalName : "";

    elements.doctorName.textContent = isSelectedDoctor ? `BS. ${doctor.fullName}` : "Bác sĩ";
    elements.avatar.textContent = isSelectedDoctor
        ? doctor.fullName.split(" ").slice(-2).map((word) => word.charAt(0)).join("")
        : "BS";
    elements.specialty.textContent = isSelectedDoctor ? doctor.specialty : "";
    elements.facility.replaceChildren(
        new Option(facilityName || "Chưa có dữ liệu cơ sở khám", facilityName),
    );
};
