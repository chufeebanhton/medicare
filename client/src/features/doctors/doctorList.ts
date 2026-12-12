import { DOCTORS, type Doctor } from "./doctorData";
import type { DoctorSelectionElements } from "./doctorElements";

function createTextElement<K extends keyof HTMLElementTagNameMap>(
    tagName: K,
    className: string,
    text: string,
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tagName);
    element.className = className;
    element.textContent = text;
    return element;
}

function createRecentDoctor(
    doctor: Doctor,
    selectedDoctorId: string,
): HTMLButtonElement {
    const isSelected = doctor.id === selectedDoctorId;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-doctor";
    button.dataset.recentDoctor = doctor.id;
    button.setAttribute("aria-pressed", String(isSelected));

    const avatar = createTextElement("span", "doctor-avatar", doctor.initials);
    avatar.setAttribute("aria-hidden", "true");

    const details = createTextElement("span", "recent-doctor-details", "");
    details.append(
        createTextElement("strong", "recent-doctor-name", doctor.name),
        createTextElement(
            "span",
            "recent-doctor-description",
            `${doctor.specialty} · Khám gần nhất: 12/11/2026`,
        ),
    );

    const status = createTextElement(
        "span",
        "recent-doctor-status",
        isSelected ? "Đang chọn" : "Khám lại",
    );
    button.append(avatar, details, status);
    return button;
}

function createDoctorCard(doctor: Doctor, selectedDoctorId: string): HTMLElement {
    const isSelected = doctor.id === selectedDoctorId;
    const card = document.createElement("article");
    card.id = `doctor-card-${doctor.id}`;
    card.dataset.testid = card.id;
    card.dataset.doctorId = doctor.id;
    card.className = isSelected
        ? "doctor-card doctor-card--selected"
        : "doctor-card";

    const header = createTextElement("div", "doctor-card-header", "");
    const avatar = createTextElement("span", "doctor-avatar", doctor.initials);
    avatar.setAttribute("aria-hidden", "true");

    const profile = createTextElement("div", "doctor-profile", "");
    profile.append(
        createTextElement("h2", "doctor-name", doctor.name),
        createTextElement(
            "p",
            "doctor-credentials",
            `${doctor.qualification} · ${doctor.experienceYears} năm kinh nghiệm`,
        ),
        createTextElement("p", "doctor-specialty", doctor.specialty),
    );

    const selectionMark = createTextElement(
        "span",
        "doctor-selection-mark",
        isSelected ? "✓" : "",
    );
    selectionMark.setAttribute("aria-hidden", "true");
    header.append(avatar, profile, selectionMark);

    const nextAvailable = createTextElement(
        "p",
        "doctor-availability",
        `Lịch trống gần nhất: ${doctor.nextAvailable}`,
    );
    const price = createTextElement(
        "strong",
        "doctor-fee",
        `${new Intl.NumberFormat("vi-VN").format(doctor.fee)}đ`,
    );
    const feeDetails = createTextElement(
        "span",
        "doctor-duration",
        `${doctor.durationMinutes} phút / lượt khám`,
    );
    const fee = createTextElement("div", "doctor-fee-details", "");
    fee.append(price, feeDetails);

    const selectButton = createTextElement(
        "button",
        "doctor-select-button",
        isSelected ? "Đang chọn" : "Chọn bác sĩ",
    );
    selectButton.type = "button";
    selectButton.id = `select-doctor-btn-${doctor.id}`;
    selectButton.dataset.testid = selectButton.id;
    selectButton.setAttribute("aria-pressed", String(isSelected));

    card.append(header, nextAvailable, fee, selectButton);
    return card;
}

export function renderRecentDoctors(
    elements: DoctorSelectionElements,
    selectedDoctorId: string,
): void {
    elements.recentDoctorList.replaceChildren(
        ...DOCTORS.slice(0, 2).map((doctor) => createRecentDoctor(doctor, selectedDoctorId)),
    );
}

export function renderDoctorList(
    elements: DoctorSelectionElements,
    selectedDoctorId: string,
    selectedSpecialty: string,
): void {
    const query = elements.searchInput.value.trim().toLocaleLowerCase("vi");
    const filteredDoctors = DOCTORS
        .filter((doctor) => selectedSpecialty === "all" || doctor.specialty === selectedSpecialty)
        .filter((doctor) => `${doctor.name} ${doctor.specialty}`.toLocaleLowerCase("vi").includes(query))
        .sort((first, second) => elements.sortSelect.value === "name"
            ? first.name.localeCompare(second.name, "vi")
            : first.availabilityOrder - second.availabilityOrder);

    elements.doctorList.replaceChildren(
        ...filteredDoctors.map((doctor) => createDoctorCard(doctor, selectedDoctorId)),
    );
    elements.emptyState.hidden = filteredDoctors.length > 0;
}

export function updateDoctorSelection(
    elements: DoctorSelectionElements,
    selectedDoctorId: string,
): void {
    const doctor = DOCTORS.find((item) => item.id === selectedDoctorId);
    elements.selectedDoctorLabel.textContent = doctor
        ? `Đã chọn: ${doctor.name}`
        : "Chưa chọn bác sĩ";

    elements.doctorList.querySelectorAll<HTMLElement>(".doctor-card").forEach((card) => {
        const isSelected = card.dataset.doctorId === selectedDoctorId;
        card.classList.toggle("doctor-card--selected", isSelected);
        const button = card.querySelector<HTMLButtonElement>(".doctor-select-button");
        if (button) {
            button.setAttribute("aria-pressed", String(isSelected));
            button.textContent = isSelected ? "Đang chọn" : "Chọn bác sĩ";
        }
    });

    elements.recentDoctorList
        .querySelectorAll<HTMLButtonElement>("[data-recent-doctor]")
        .forEach((button) => {
            const isSelected = button.dataset.recentDoctor === selectedDoctorId;
            button.classList.toggle("recent-doctor--selected", isSelected);
            button.setAttribute("aria-pressed", String(isSelected));
            const status = button.querySelector<HTMLElement>(".recent-doctor-status");
            if (status) {
                status.textContent = isSelected ? "Đang chọn" : "Khám lại";
            }
        });
}
