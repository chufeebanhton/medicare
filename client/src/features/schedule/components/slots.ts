import type { Slot } from "../types/schedule";

export const renderSlots = (
    container: HTMLElement,
    slots: Slot[],
    selectedSlotId: number | null,
    onSelect: (slot: Slot) => void,
): void => {
    const buttons = slots.map((slot) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "slot";
        button.textContent = `${slot.startTime} - ${slot.endTime}`;
        // Nếu giờ này không còn trống
        if (!slot.isAvailable) {
            button.classList.add("slot--booked");
            button.style.textDecoration = "none";   
            const note=document.createElement("small");
            note.textContent = "Đã có người đặt";
        note.style.display="block";
        note.style.fontSize="0.8rem";
        note.style.color = "#b91c1c";
        button.appendChild(note);
        }
        button.disabled = !slot.isAvailable;
        button.classList.toggle("slot--booked", !slot.isAvailable);
        button.classList.toggle("slot--selected", slot.timeSlotId === selectedSlotId);
        button.setAttribute("aria-pressed", String(slot.timeSlotId === selectedSlotId));
        button.addEventListener("click", () => onSelect(slot));
        return button;
    });

    container.replaceChildren(...buttons);
};
