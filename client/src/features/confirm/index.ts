import { renderScheduleSummary } from "./components/scheduleSummary";
import { bindConfirmBackButton } from "./handlers/confirmNavigation";
import { readSchedulePreview } from "./services/readSchedulePreview";

export const initializeConfirm = (): void => {
    renderScheduleSummary(readSchedulePreview());
    bindConfirmBackButton();
};
