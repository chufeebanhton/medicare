import type { ScheduleElements } from "../scheduleElement";

export interface ScheduleEventHandlers {
    onPreviousMonth: () => void;
    onNextMonth: () => void;
    onRetry: () => void;
    onReasonInput: () => void;
    onNoteInput: () => void;
    onVisitTypeChange: () => void;
    onBack: () => void;
    onNext: () => void;
}

// Nối các nút và ô nhập trên trang với hàm xử lý do controller cung cấp.
export const bindScheduleEvents = (
    elements: ScheduleElements,
    handlers: ScheduleEventHandlers,
): void => {
    elements.previousMonth.addEventListener("click", handlers.onPreviousMonth);
    elements.nextMonth.addEventListener("click", handlers.onNextMonth);
    elements.retryButton.addEventListener("click", handlers.onRetry);
    elements.reasonInput.addEventListener("input", handlers.onReasonInput);
    elements.noteInput.addEventListener("input", handlers.onNoteInput);
    elements.visitTypeSelect.addEventListener("change", handlers.onVisitTypeChange);
    elements.backButton.addEventListener("click", handlers.onBack);
    elements.nextButton.addEventListener("click", handlers.onNext);
};
