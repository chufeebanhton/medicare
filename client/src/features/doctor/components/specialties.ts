import type { Specialty } from "../apis/specialties";

export const renderSpecialtyChips = (
    container: HTMLElement,
    specialties: Specialty[],
    activeId = "", // "" là "Tất cả"
    onSelect?: (specialtyId: number | null) => void,
): void => {
    const items = [
        { id: "", label: "Tất cả" },
        ...specialties.map((s) => ({ id: String(s.id), label: s.specialtyName })),
    ];

    const buttons = items.map(({ id, label }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = id === activeId ? "chip chip--active" : "chip";
        button.dataset.specialtyId = id;
        button.textContent = label;
        button.addEventListener("click", () => {
            container.querySelectorAll(".chip").forEach((chip) => {
                chip.classList.toggle("chip--active", chip === button);
            });
            onSelect?.(id ? Number(id) : null);
        });
        return button;
    });

    container.replaceChildren(...buttons);
};

export const setActiveSpecialtyChip = (container: HTMLElement, specialtyId: number | null): void => {
    const activeId = specialtyId === null ? "" : String(specialtyId);
    container.querySelectorAll<HTMLButtonElement>(".chip").forEach((button) => {
        button.classList.toggle("chip--active", button.dataset.specialtyId === activeId);
    });
};
