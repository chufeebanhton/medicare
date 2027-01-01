import { renderSlots } from "../components/slots";
import { getScheduleSlots, getWorkingDays } from "../services/scheduleService";
import {
    saveScheduleSelection,
    type SavedScheduleSelection,
} from "../state/scheduleSelection.state";
import type { ScheduleDate, Slot } from "../types/schedule";
import { ScheduleApiError as ScheduleApiErrorClass } from "../types/schedule";
import { formatDate, toDate, toDateText } from "../utils/scheduleDate";
import type { ScheduleElements } from "../scheduleElement";

export interface SchedulePageState {
    selectedDate: string;
    selectedSlotId: number | null;
    showMonth: Date;
    savedSelection: SavedScheduleSelection | null;
    restoreNotice: string | null;
    workingDays: ScheduleDate[];
    slots: Slot[];
    visitType: string;
    reason: string;
    note: string;
}

interface ScheduleDataControllerOptions {
    elements: ScheduleElements;
    doctorId: number;
    today: string;
    maxDate: string;
    state: SchedulePageState;
    drawCalendar: () => void;
    setStatus: (message: string, isError?: boolean) => void;
    updateNextButtonState: () => void;
    clearSelection: () => void;
    clearSavedSelection: () => void;
    onSelectSlot: (slot: Slot) => void;
}

// Quản lý tải dữ liệu lịch, xác định ngày còn chỗ và khôi phục slot đã lưu.
export const createScheduleDataController = (options: ScheduleDataControllerOptions) => {
    const { elements, doctorId, today, maxDate, state } = options;
    let requestNumber = 0;

    // Tìm ngày làm việc còn chỗ sớm nhất sau ngày hiện tại, trong giới hạn lịch cho phép.
    const findNextAvailableDate = (afterDate: string): string | null =>
        state.workingDays
            .filter((day) =>
                day.date > afterDate
                && day.date <= maxDate
                && day.status === "AVAILABLE"
                && day.scheduleId !== null,
            )
            .sort((first, second) => first.date.localeCompare(second.date))[0]?.date ?? null;

    // Tải slot của ngày đang chọn; chỉ khôi phục slot cũ nếu slot đó vẫn còn trống.
    const loadSchedule = async (requestedScheduleId?: number | null): Promise<void> => {
        const currentRequest = ++requestNumber;
        options.clearSelection();
        state.slots = [];
        renderSlots(elements.slotGrid, state.slots, state.selectedSlotId, options.onSelectSlot);
        elements.retryButton.hidden = true;

        const weekday = toDate(state.selectedDate).toLocaleDateString("vi-VN", { weekday: "long" });
        const prefix = state.selectedDate === today ? "Hôm nay · " : "";
        elements.dateLabel.textContent = `${prefix}${weekday}, ${formatDate(state.selectedDate)}`;
        options.setStatus("Đang tải khung giờ...");

        try {
            const workingDay = state.workingDays.find((day) => day.date === state.selectedDate);
            if (workingDay?.status === "FULL") {
                options.setStatus("Lịch khám ngày này đã kín");
                return;
            }
            if (!workingDay || workingDay.status === "OFF" || workingDay.scheduleId === null) {
                options.setStatus("Bác sĩ không có lịch trong ngày này");
                return;
            }

            const scheduleId = requestedScheduleId ?? workingDay.scheduleId;
            if (scheduleId !== workingDay.scheduleId) {
                options.setStatus("Không tìm thấy lịch làm việc của ngày đã chọn.", true);
                return;
            }

            const response = await getScheduleSlots(scheduleId);
            // Bỏ qua response của lần tải trước nếu người dùng đã chọn ngày khác trong lúc chờ.
            if (currentRequest !== requestNumber) return;

            state.slots = response.data.slots;
            renderSlots(elements.slotGrid, state.slots, state.selectedSlotId, options.onSelectSlot);
            if (state.slots.length === 0) {
                if (
                    state.savedSelection?.date === state.selectedDate
                    && state.savedSelection.scheduleId === scheduleId
                ) {
                    options.clearSavedSelection();
                    options.setStatus("Khung giờ đã chọn không còn khả dụng. Vui lòng chọn lại.");
                    return;
                }
                options.setStatus("Ngày này chưa có khung giờ khám.");
                return;
            }

            // Đánh dấu ngày kín và chuyển sang ngày còn chỗ kế tiếp nếu toàn bộ slot đã được đặt.
            if (state.slots.every((slot) => !slot.isAvailable)) {
                // Nếu ngày của lựa chọn đã lưu kín, xóa lựa chọn đó trước khi chuyển ngày.
                if (
                    state.savedSelection?.date === state.selectedDate
                    && state.savedSelection.scheduleId === scheduleId
                ) {
                    options.clearSavedSelection();
                }
                state.workingDays = state.workingDays.map((day) =>
                    day.date === state.selectedDate ? { ...day, status: "FULL" } : day,
                );
                options.drawCalendar();

                const nextAvailableDate = findNextAvailableDate(state.selectedDate);
                if (nextAvailableDate) {
                    state.selectedDate = nextAvailableDate;
                    options.drawCalendar();
                    return loadSchedule();
                }
                options.setStatus("Lịch khám ngày này đã kín");
                return;
            }

            if (
                state.savedSelection?.doctorId === doctorId
                && state.savedSelection.date === state.selectedDate
                && state.savedSelection.scheduleId === scheduleId
            ) {
                const savedSlot = state.slots.find(
                    (slot) => slot.timeSlotId === state.savedSelection?.timeSlotId,
                );
                if (!savedSlot?.isAvailable) {
                    options.clearSavedSelection();
                    options.setStatus("Khung giờ đã chọn không còn khả dụng. Vui lòng chọn lại.");
                    return;
                }

                state.selectedSlotId = savedSlot.timeSlotId;
                state.savedSelection = {
                    ...state.savedSelection,
                    startTime: savedSlot.startTime,
                    endTime: savedSlot.endTime,
                    visitType: state.visitType,
                };
                saveScheduleSelection(state.savedSelection);
                options.setStatus("");
                options.updateNextButtonState();
                renderSlots(elements.slotGrid, state.slots, state.selectedSlotId, options.onSelectSlot);
                return;
            }

            options.setStatus("");
        } catch (error) {
            // Không để lỗi của request cũ ghi đè trạng thái của ngày đang được tải mới hơn.
            if (currentRequest !== requestNumber) return;
            const notFound = error instanceof ScheduleApiErrorClass && error.status === 404;
            options.setStatus(notFound ? "Không tìm thấy lịch khám của ngày này." : "Không tải được lịch khám.", true);
            elements.retryButton.hidden = false;
        }
    };

    // Tải ngày làm việc, kiểm tra ngày đã lưu rồi mới tải các slot của ngày đó.
    const loadWorkingDays = async (): Promise<void> => {
        elements.calendarNote.textContent = "Đang tải ngày có lịch làm việc...";
        try {
            const response = await getWorkingDays(doctorId);
            state.workingDays = response.data;
            let scheduleIdToLoad: number | undefined;

            if (state.savedSelection) {
                const savedWorkingDay = state.workingDays.find(
                    (day) => day.date === state.savedSelection?.date,
                );
                if (
                    state.savedSelection.doctorId === doctorId
                    && state.savedSelection.date >= today
                    && state.savedSelection.date <= maxDate
                    && savedWorkingDay?.status === "AVAILABLE"
                    && savedWorkingDay.scheduleId === state.savedSelection.scheduleId
                ) {
                    state.selectedDate = state.savedSelection.date;
                    state.showMonth = new Date(
                        toDate(state.selectedDate).getFullYear(),
                        toDate(state.selectedDate).getMonth(),
                        1,
                    );
                    scheduleIdToLoad = state.savedSelection.scheduleId;
                } else {
                    options.clearSavedSelection();
                    state.restoreNotice = "Lựa chọn trước không còn khả dụng. Vui lòng chọn lại.";
                }
            }

            if (!scheduleIdToLoad && state.workingDays.find((day) => day.date === today)?.status === "FULL") {
                state.selectedDate = findNextAvailableDate(today) ?? today;
            }

            const lastAvailableDay = [...state.workingDays]
                .reverse()
                .find((day) => day.status === "AVAILABLE");
            elements.remaining.textContent =
                `Còn ${state.workingDays.filter((day) => day.status !== "OFF").length} ngày có lịch trong 3 tháng tới`;
            elements.calendarNote.textContent = lastAvailableDay
                ? `Chỉ chọn được từ hôm nay (${formatDate(today)}) đến ${formatDate(lastAvailableDay.date)}.`
                : "Hiện không có ngày nào còn lịch khám trong 3 tháng tới.";

            options.drawCalendar();
            await loadSchedule(scheduleIdToLoad);
            if (state.restoreNotice && elements.status.textContent === "") {
                options.setStatus(state.restoreNotice);
            }
        } catch (error) {
            const notFound = error instanceof ScheduleApiErrorClass && error.status === 404;
            elements.calendarNote.textContent = notFound
                ? "Không tìm thấy bác sĩ."
                : "Không tải được ngày làm việc.";
            options.setStatus(notFound ? "Không tìm thấy được bác sĩ." : "Không tải được lịch khám.", true);
            elements.retryButton.hidden = false;
        }
    };

    return { loadSchedule, loadWorkingDays };
};
