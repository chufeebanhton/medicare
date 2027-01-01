import { renderScheduleSummary } from "./components/scheduleSummary";
import { readSchedulePreview } from "./services/readSchedulePreview";

export const initializeConfirm = (): void => {
    renderScheduleSummary(readSchedulePreview());
};
