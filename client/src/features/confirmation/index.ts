interface AppointmentSummary {
    doctorId: number;
    doctorName: string;
    specialty: string;
    hospital: string;
    facility: string;
    date: string;
    startTime: string;
    endTime: string;
    visitType: string;
    reason: string;
    note: string;
}

const readAppointment = (): AppointmentSummary | null => {
    const value = window.localStorage.getItem("selected_schedule");
    if (!value) return null;

    try {
        const parsed: unknown = JSON.parse(value);
        if (!parsed || typeof parsed !== "object") return null;
        const appointment = parsed as Partial<AppointmentSummary>;
        if (
            typeof appointment.doctorId !== "number" ||
            typeof appointment.date !== "string" ||
            typeof appointment.startTime !== "string" ||
            typeof appointment.endTime !== "string"
        ) {
            return null;
        }
        return {
            doctorId: appointment.doctorId,
            doctorName: appointment.doctorName ?? "",
            specialty: appointment.specialty ?? "",
            hospital: appointment.hospital ?? "",
            facility: appointment.facility ?? "",
            date: appointment.date,
            startTime: appointment.startTime,
            endTime: appointment.endTime,
            visitType: appointment.visitType ?? "",
            reason: appointment.reason ?? "",
            note: appointment.note ?? "",
        };
    } catch {
        return null;
    }
};

const setText = (selector: string, value: string): void => {
    const element = document.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Missing confirmation page element: ${selector}`);
    element.textContent = value || "Chưa cập nhật";
};

const formatDate = (date: string): string => {
    const [year, month, day] = date.split("-");
    return day && month && year ? `${day}/${month}/${year}` : date;
};

export const initializeConfirmation = (): void => {
    const appointment = readAppointment();
    const doctorId = appointment?.doctorId ?? Number(new URLSearchParams(window.location.search).get("doctorId"));
    const scheduleUrl = `schedule.html${Number.isFinite(doctorId) && doctorId > 0 ? `?doctorId=${doctorId}` : ""}`;
    const backLink = document.querySelector<HTMLAnchorElement>("#confirmation_back_link");
    const editButton = document.querySelector<HTMLButtonElement>("#confirmation_edit");
    const submitButton = document.querySelector<HTMLButtonElement>("#confirmation_submit");
    const status = document.querySelector<HTMLElement>("#confirmation_status");
    if (!backLink || !editButton || !submitButton || !status) {
        throw new Error("Missing required confirmation page controls.");
    }

    backLink.href = scheduleUrl;
    editButton.addEventListener("click", () => {
        window.location.href = scheduleUrl;
    });

    if (appointment) {
        setText("#confirmation_doctor", appointment.doctorName);
        setText("#confirmation_specialty", appointment.specialty);
        setText("#confirmation_facility", appointment.facility || appointment.hospital);
        setText("#confirmation_date", formatDate(appointment.date));
        setText("#confirmation_time", `${appointment.startTime} - ${appointment.endTime}`);
        setText("#confirmation_visit_type", appointment.visitType === "IN_PERSON" ? "Khám trực tiếp" : appointment.visitType);
        setText("#confirmation_reason", appointment.reason);
        setText("#confirmation_note", appointment.note || "Không có");
    } else {
        submitButton.disabled = true;
        status.hidden = false;
        status.textContent = "Chưa có lịch khám được chọn. Vui lòng quay lại bước đặt lịch.";
    }

    submitButton.addEventListener("click", () => {
        status.hidden = false;
        status.textContent = "Chức năng gửi xác nhận đặt lịch chưa được kết nối với API.";
    });
};
