const specialtiesRender = async (): Promise<void> => {
    
}
type Specialty = {
    id: number;
    specialtyName: string;
    totalDoctors: number;
};

export function renderSpecialtyChips(
    container: HTMLElement,
    specialties: Specialty[],
    activeId = "" // "" là "Tất cả"
) {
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
        return button;
    });

    container.replaceChildren(...buttons);
}
