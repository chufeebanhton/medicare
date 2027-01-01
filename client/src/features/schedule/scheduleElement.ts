// File này chỉ lo TÌM các phần tử HTML của trang đặt lịch

// Tìm 1 phần tử theo id, không thấy thì báo lỗi rõ ràng.

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) throw new Error(`Thiếu phần tử: ${selector}`);
    return element;
};

export const getScheduleElements = () => ({
    avatar: requireElement<HTMLElement>("#summary_avatar"), // Ô chữ viết tắt
    doctorName: requireElement<HTMLElement>("#summary_doctor_name"), // Tên bác sĩ
    specialty: requireElement<HTMLElement>("#summary_specialty"), // Chuyên khoa
    remaining: requireElement<HTMLElement>("#summary_remaining"), // Số ngày còn lại
    monthLabel: requireElement<HTMLElement>("#calendar_month"), // Chữ "Tháng x, năm"
    previousMonth: requireElement<HTMLButtonElement>("#calendar_prev"), // Nút tháng trước
    nextMonth: requireElement<HTMLButtonElement>("#calendar_next"), // Nút tháng sau
    days: requireElement<HTMLElement>("#calendar_days"), // Lưới ngày
    calendarNote: requireElement<HTMLElement>("#calendar_note"), // Ghi chú dưới lịch
    dateLabel: requireElement<HTMLElement>("#slot_date_label"), // Ngày đang chọn
    status: requireElement<HTMLElement>("#schedule_status"), // Thông báo loading, rỗng, lỗi
    retryButton: requireElement<HTMLButtonElement>("#schedule_retry"), // Nút thử lại
    slotGrid: requireElement<HTMLElement>("#slot_grid"), // Lưới khung giờ
    facility: requireElement<HTMLSelectElement>("#schedule_facility"), // Ô cơ sở khám
    visitTypeSelect: requireElement<HTMLSelectElement>("#schedule_visit_type"), // Hình thức khám
    reasonInput: requireElement<HTMLInputElement>("#schedule_reason"), // Lý do khám
    noteInput: requireElement<HTMLTextAreaElement>("#schedule_note"), // Ghi chú cho bác sĩ
    backButton: requireElement<HTMLButtonElement>("#schedule_back"), // Nút quay lại
    nextButton: requireElement<HTMLButtonElement>("#schedule_next"), // Nút tiếp tục
});

// Tự lấy kiểu từ hàm trên, khỏi phải viết lại 1 interface
export type ScheduleElements = ReturnType<typeof getScheduleElements>;