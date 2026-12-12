import { ACCESS_TOKEN_STORAGE_KEY } from "../auth/authApi";

interface Doctor {
    id: string;
    name: string;
    specialty: string;
    qualification: string;
    experienceYears: number;
    nextAvailable: string;
    availabilityOrder: number;
    fee: number;
    durationMinutes: number;
    initials: string;
}

const DOCTORS: Doctor[] = [
    {
        id: "DOC-01",
        name: "BS. Nguyễn Minh Anh",
        specialty: "Khám tổng quát",
        qualification: "Thạc sĩ",
        experienceYears: 12,
        nextAvailable: "Hôm nay, 08:00",
        availabilityOrder: 1,
        fee: 250000,
        durationMinutes: 30,
        initials: "MA",
    },
    {
        id: "DOC-02",
        name: "BS. Trần Thanh Tâm",
        specialty: "Tim mạch",
        qualification: "Bác sĩ chuyên khoa II",
        experienceYears: 15,
        nextAvailable: "Hôm nay, 10:30",
        availabilityOrder: 2,
        fee: 300000,
        durationMinutes: 30,
        initials: "TT",
    },
    {
        id: "DOC-03",
        name: "BS. Lê Thu Hà",
        specialty: "Da liễu",
        qualification: "Thạc sĩ",
        experienceYears: 8,
        nextAvailable: "Ngày mai, 09:00",
        availabilityOrder: 3,
        fee: 220000,
        durationMinutes: 30,
        initials: "TH",
    },
    {
        id: "DOC-04",
        name: "BS. Phạm Quốc Bảo",
        specialty: "Nhi khoa",
        qualification: "Bác sĩ chuyên khoa I",
        experienceYears: 10,
        nextAvailable: "Ngày mai, 14:00",
        availabilityOrder: 4,
        fee: 250000,
        durationMinutes: 30,
        initials: "QB",
    },
];

const SELECTED_DOCTOR_STORAGE_KEY = "medicare.selectedDoctorId";

const redirectToLoginIfUnauthenticated = (): void => {
    if (!window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)) {
        window.location.replace("/auth.html?mode=login");
    }
};

window.addEventListener("pageshow", redirectToLoginIfUnauthenticated);
redirectToLoginIfUnauthenticated();

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error(`Missing required doctor selection element: ${selector}`);
    }

    return element;
};

const recentDoctorList = requireElement<HTMLDivElement>("#recent-doctor-list");
const searchInput = requireElement<HTMLInputElement>("#doctor-search-input");
const sortSelect = requireElement<HTMLSelectElement>("#doctor-sort-select");
const specialtyFilters = requireElement<HTMLDivElement>("#specialty-filter-select");
const doctorList = requireElement<HTMLDivElement>("#doctor-list");
const emptyState = requireElement<HTMLParagraphElement>("#doctor-empty-state");
const selectedDoctorLabel = requireElement<HTMLParagraphElement>("#selected-doctor-label");
const continueButton = requireElement<HTMLButtonElement>("#continue-doctor-selection");
const feedback = requireElement<HTMLParagraphElement>("#doctor-feedback");

const storedDoctorId = window.sessionStorage.getItem(SELECTED_DOCTOR_STORAGE_KEY);
let selectedDoctorId = DOCTORS.some((doctor) => doctor.id === storedDoctorId)
    ? storedDoctorId ?? ""
    : DOCTORS[0]?.id ?? "";
let selectedSpecialty = "all";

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

function findDoctor(id: string): Doctor | undefined {
    return DOCTORS.find((doctor) => doctor.id === id);
}

function updateSelectedDoctor(): void {
    const doctor = findDoctor(selectedDoctorId);
    selectedDoctorLabel.textContent = doctor
        ? `Đã chọn: ${doctor.name}`
        : "Chưa chọn bác sĩ";

    doctorList.querySelectorAll<HTMLElement>(".doctor-card").forEach((card) => {
        const isSelected = card.dataset.doctorId === selectedDoctorId;
        card.classList.toggle("doctor-card--selected", isSelected);
        const button = card.querySelector<HTMLButtonElement>(".doctor-select-button");
        if (button) {
            button.setAttribute("aria-pressed", String(isSelected));
            button.textContent = isSelected ? "Đang chọn" : "Chọn bác sĩ";
        }
    });

    recentDoctorList.querySelectorAll<HTMLButtonElement>("[data-recent-doctor]").forEach((button) => {
        const isSelected = button.dataset.recentDoctor === selectedDoctorId;
        button.classList.toggle("recent-doctor--selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
        const status = button.querySelector<HTMLElement>(".recent-doctor-status");
        if (status) {
            status.textContent = isSelected ? "Đang chọn" : "Khám lại";
        }
    });
}

function selectDoctor(id: string): void {
    if (!findDoctor(id)) {
        return;
    }

    selectedDoctorId = id;
    feedback.textContent = "";
    updateSelectedDoctor();
}

function createRecentDoctor(doctor: Doctor): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "recent-doctor";
    button.dataset.recentDoctor = doctor.id;
    button.setAttribute("aria-pressed", String(doctor.id === selectedDoctorId));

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
        doctor.id === selectedDoctorId ? "Đang chọn" : "Khám lại",
    );
    button.append(avatar, details, status);
    return button;
}

function createDoctorCard(doctor: Doctor): HTMLElement {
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

function renderDoctors(): void {
    const query = searchInput.value.trim().toLocaleLowerCase("vi");
    const filteredDoctors = DOCTORS
        .filter((doctor) => selectedSpecialty === "all" || doctor.specialty === selectedSpecialty)
        .filter((doctor) => `${doctor.name} ${doctor.specialty}`.toLocaleLowerCase("vi").includes(query))
        .sort((first, second) => sortSelect.value === "name"
            ? first.name.localeCompare(second.name, "vi")
            : first.availabilityOrder - second.availabilityOrder);

    doctorList.replaceChildren(...filteredDoctors.map(createDoctorCard));
    emptyState.hidden = filteredDoctors.length > 0;
}

recentDoctorList.replaceChildren(
    ...DOCTORS.slice(0, 2).map(createRecentDoctor),
);
renderDoctors();
updateSelectedDoctor();

searchInput.addEventListener("input", renderDoctors);
sortSelect.addEventListener("change", renderDoctors);

specialtyFilters.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest<HTMLButtonElement>("[data-specialty]");
    if (!button?.dataset.specialty) {
        return;
    }

    selectedSpecialty = button.dataset.specialty;
    specialtyFilters.querySelectorAll<HTMLButtonElement>("[data-specialty]").forEach((filter) => {
        const isActive = filter === button;
        filter.classList.toggle("specialty-filter--active", isActive);
        filter.setAttribute("aria-pressed", String(isActive));
    });
    renderDoctors();
});

doctorList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest<HTMLButtonElement>(".doctor-select-button");
    const doctorId = button?.closest<HTMLElement>("[data-doctor-id]")?.dataset.doctorId;
    if (doctorId) {
        selectDoctor(doctorId);
    }
});

recentDoctorList.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const button = event.target.closest<HTMLButtonElement>("[data-recent-doctor]");
    if (button?.dataset.recentDoctor) {
        selectDoctor(button.dataset.recentDoctor);
    }
});

continueButton.addEventListener("click", () => {
    if (!findDoctor(selectedDoctorId)) {
        feedback.textContent = "Vui lòng chọn một bác sĩ để tiếp tục.";
        return;
    }

    window.sessionStorage.setItem(SELECTED_DOCTOR_STORAGE_KEY, selectedDoctorId);
    feedback.textContent = "Đã lưu lựa chọn bác sĩ.";
});
