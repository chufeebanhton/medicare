import type { Doctor } from "../apis/doctorAPI";

const formatMoney = (price: number): string =>
    new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
        maximumFractionDigits: 0,
    }).format(price);

const createText = (tag: string, className: string, text: string): HTMLElement => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
};

const getInitials = (name: string): string =>
    name
        .split(" ")
        .slice(-2)
        .map((word) => word.charAt(0))
        .join("");

export const createDoctorCard = (
    doctor: Doctor,
    selectedDoctorId: number | null,
    onSelect: (doctor: Doctor) => void,
): HTMLElement => {
    const isSelected = selectedDoctorId === doctor.id;
    const card = document.createElement("article");
    card.id = String(doctor.id);
    card.className = "doctor-card";
    card.classList.toggle("doctor-card--selected", isSelected);
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-pressed", String(isSelected));

    const avatar = createText("div", "doctor-card__avatar", getInitials(doctor.fullName));
    avatar.setAttribute("aria-hidden", "true");

    const time = doctor.nearestSlot.slice(11, 19);
    const slotText = doctor.nearestSlot
        ? `Lịch trống gần nhất: Hôm nay, ${time}`
        : "Hôm nay đã hết lịch";
    const lines: [string, string, string][] = [
        ["h3", "doctor-card__name", `BS. ${doctor.fullName}`],
        ["p", "doctor-card__meta", `${doctor.degree} · ${new Date().getFullYear() - doctor.practicingSince} năm kinh nghiệm`],
        ["p", "doctor-card__specialty", doctor.specialty],
        ["p", "doctor-card__slot", slotText],
        ["p", "doctor-card__price", `${formatMoney(doctor.consultationFee)} / lượt khám`],
        ["p", "doctor-card__duration", "(30 phút)"],
    ];

    const info = document.createElement("div");
    info.className = "doctor-card__info";
    info.append(...lines.map(([tag, className, text]) => createText(tag, className, text)));

    const radio = createText("span", "doctor-card__radio", isSelected ? "✓" : "");
    radio.setAttribute("aria-hidden", "true");
    card.append(avatar, info, radio);
    card.addEventListener("click", () => onSelect(doctor));
    card.addEventListener("keydown", (event: KeyboardEvent) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onSelect(doctor);
        }
    });

    return card;
};
