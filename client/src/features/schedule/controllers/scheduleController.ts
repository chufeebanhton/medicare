import { renderCalendar } from "../components/calendar";
import { renderDoctorSummary } from "../components/doctorSummary";
import { renderSlots } from "../components/slots";
import { createScheduleDataController, type SchedulePageState } from "./scheduleDataController";
import { bindScheduleEvents } from "../handlers/scheduleEvents";
import { clearSavedScheduleSelection, readSavedScheduleSelection, saveScheduleSelection } from "../state/scheduleSelection.state";
import { getDoctorState } from "../state/doctor.state";
import type { Slot } from "../types/schedule";
import {
    addMonthsClamped,
    getTodayInVietnam,
    toDate,
    toDateText,
} from "../utils/scheduleDate";
import type { ScheduleElements } from "../scheduleElement";

const MAX_MONTHS = 3;

// Khởi tạo state, nối các controller con rồi bắt đầu tải lịch cho trang đặt lịch.
export const InitializeSchedule = async (elements: ScheduleElements): Promise<void> => {
    const doctor = getDoctorState();
    const queryDoctorId = Number(new URLSearchParams(window.location.search).get("doctorId"));
    const doctorId = Number.isInteger(queryDoctorId) && queryDoctorId > 0 ? queryDoctorId : doctor?.id ?? 0;
    const today = getTodayInVietnam();
    const maxDate = toDateText(addMonthsClamped(toDate(today), MAX_MONTHS));

    const state: SchedulePageState = {
        selectedDate: today,
        selectedSlotId: null,
        showMonth: new Date(toDate(today).getFullYear(), toDate(today).getMonth(), 1),
        savedSelection: readSavedScheduleSelection(),
        restoreNotice: null,
        workingDays: [],
        slots: [],
        visitType: "",
        reason: "",
        note: "",
    };
    const savedVisitType = state.savedSelection?.visitType;
    if (
        savedVisitType
        && Array.from(elements.visitTypeSelect.options).some((option) => option.value === savedVisitType)
    ) {
        elements.visitTypeSelect.value = savedVisitType;
    }
    state.visitType = elements.visitTypeSelect.value;
    state.reason = state.savedSelection?.reason ?? "";
    state.note = state.savedSelection?.note ?? "";
    elements.reasonInput.value = state.reason;
    elements.noteInput.value = state.note;

    // Hiển thị trạng thái tải, rỗng hoặc lỗi ở vùng thông báo của lịch.
    const setStatus = (message: string, isError = false): void => {
        elements.status.textContent = message;
        elements.status.hidden = message === "";
        elements.status.classList.toggle("schedule-status--error", isError);
    };

    // Chỉ cho phép tiếp tục khi đã chọn slot và nhập lý do khám không rỗng.
    const updateNextButtonState = (): void => {
        const reasonMissing = state.reason.trim() === "";
        elements.nextButton.disabled = state.selectedSlotId === null || reasonMissing;
        if (state.selectedSlotId !== null && reasonMissing) {
            setStatus("Vui lòng nhập lý do khám.", true);
        } else if (elements.status.textContent === "Vui lòng nhập lý do khám.") {
            setStatus("");
        }
    };

    // Xóa cả state trong trang lẫn bản lưu khi ngày hoặc slot cũ không còn dùng được.
    const clearSelectionFromStorage = (): void => {
        state.savedSelection = null;
        clearSavedScheduleSelection();
    };

    // Bỏ slot đang chọn trong state và khóa nút tiếp tục khi lịch được tải lại.
    const clearSelection = (): void => {
        state.selectedSlotId = null;
        elements.nextButton.disabled = true;
    };

    // Vẽ lịch theo state hiện tại; chọn ngày sẽ tải lại danh sách khung giờ tương ứng.
    const drawCalendar = (): void => {
        renderCalendar(
            {
                days: elements.days,
                monthLabel: elements.monthLabel,
                previousMonth: elements.previousMonth,
                nextMonth: elements.nextMonth,
            },
            {
                today,
                maxDate,
                selectedDate: state.selectedDate,
                showMonth: state.showMonth,
                workingDays: state.workingDays,
                onSelectDate: (date, scheduleId) => {
                    if (date !== state.selectedDate) clearSelectionFromStorage();
                    state.selectedDate = date;
                    drawCalendar();
                    void dataController.loadSchedule(scheduleId);
                },
            },
        );
    };

    // Lưu slot cùng thông tin giờ và nội dung form để trang confirmation có thể đọc lại.
    const onSelectSlot = (slot: Slot): void => {
        const workingDay = state.workingDays.find((day) => day.date === state.selectedDate);
        if (!workingDay || workingDay.scheduleId === null) {
            setStatus("Không tìm thấy lịch làm việc của ngày đã chọn.", true);
            return;
        }

        state.selectedSlotId = slot.timeSlotId;
        state.savedSelection = {
            doctorId,
            date: state.selectedDate,
            scheduleId: workingDay.scheduleId,
            timeSlotId: slot.timeSlotId,
            startTime: slot.startTime,
            endTime: slot.endTime,
            visitType: state.visitType,
            reason: state.reason,
            note: state.note,
        };
        saveScheduleSelection(state.savedSelection);
        setStatus("");
        updateNextButtonState();
        renderSelectedSlots();
    };

    // Vẽ lại slot để thể hiện slot nào đang được chọn.
    const renderSelectedSlots = (): void => {
        renderSlots(elements.slotGrid, state.slots, state.selectedSlotId, onSelectSlot);
    };

    const dataController = createScheduleDataController({
        elements,
        doctorId,
        today,
        maxDate,
        state,
        drawCalendar,
        setStatus,
        updateNextButtonState,
        clearSelection,
        clearSavedSelection: clearSelectionFromStorage,
        onSelectSlot,
    });

    // Đổi tháng hiển thị mà không thay ngày/slot đang được chọn.
    const onPreviousMonth = (): void => {
        state.showMonth = new Date(state.showMonth.getFullYear(), state.showMonth.getMonth() - 1, 1);
        drawCalendar();
    };

    // Đổi sang tháng tiếp theo mà không tải lại dữ liệu ngày làm việc.
    const onNextMonth = (): void => {
        state.showMonth = new Date(state.showMonth.getFullYear(), state.showMonth.getMonth() + 1, 1);
        drawCalendar();
    };

    // Thử tải lại ngày và slot sau khi một yêu cầu trước đó thất bại.
    const onRetry = (): void => {
        void dataController.loadWorkingDays();
    };

    // Cập nhật và lưu lý do khám; đồng thời áp dụng điều kiện bật/tắt nút tiếp tục.
    const onReasonInput = (): void => {
        state.reason = elements.reasonInput.value;
        if (state.savedSelection) {
            state.savedSelection = { ...state.savedSelection, reason: state.reason };
            saveScheduleSelection(state.savedSelection);
        }
        updateNextButtonState();
    };

    // Cập nhật và lưu ghi chú nếu người dùng đã chọn một slot.
    const onNoteInput = (): void => {
        state.note = elements.noteInput.value;
        if (!state.savedSelection) return;

        state.savedSelection = { ...state.savedSelection, note: state.note };
        saveScheduleSelection(state.savedSelection);
    };

    // Lưu value của hình thức khám vào lựa chọn hiện tại nếu đã có slot được chọn.
    const onVisitTypeChange = (): void => {
        state.visitType = elements.visitTypeSelect.value;
        if (!state.savedSelection) return;

        state.savedSelection = { ...state.savedSelection, visitType: state.visitType };
        saveScheduleSelection(state.savedSelection);
    };

    // Quay lại danh sách bác sĩ, giữ phân trang và bác sĩ hiện tại trên URL.
    const onBack = (): void => {
        const params = new URLSearchParams(window.location.search);
        const returnPage = Number(params.get("returnPage"));
        const doctorPage = Number.isInteger(returnPage) && returnPage > 0 ? returnPage : 1;
        const doctorUrl = new URL("doctor.html", window.location.href);
        doctorUrl.searchParams.set("page", String(doctorPage));
        doctorUrl.searchParams.set("doctorId", String(doctorId));
        window.location.href = doctorUrl.toString();
    };

    // Chặn điều hướng nếu thiếu lý do hoặc slot; nếu hợp lệ thì mở trang confirmation.
    const onNext = (): void => {
        if (!state.reason.trim()) {
            setStatus("Vui lòng nhập lý do khám.", true);
            elements.reasonInput.focus();
            return;
        }
        if (state.selectedSlotId === null) {
            setStatus("Vui lòng chọn khung giờ khám.", true);
            return;
        }

        window.location.href = "/confirm.html";
    };

    renderDoctorSummary(elements, doctor, doctorId);
    bindScheduleEvents(elements, {
        onPreviousMonth,
        onNextMonth,
        onRetry,
        onReasonInput,
        onNoteInput,
        onVisitTypeChange,
        onBack,
        onNext,
    });

    drawCalendar();
    void dataController.loadWorkingDays();
};
