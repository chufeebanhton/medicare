// File này lo XỬ LÝ: vẽ lịch, vẽ khung giờ, bấm chọn
import { getSchedule, ScheduleApiError, type Slot } from "./scheduleAPI";
import type { ScheduleElements } from "./scheduleElement";

const STORAGE_KEY = "selected_schedule"; // Tên chỗ lưu cho bước bốn
const MAX_MONTHS = 3; // Theo Figma chỉ đặt được trong 3 tháng

// Đổi date thành chữ "YYYY-MM-DD"
const toDateText = (date: Date): string => 
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

// Đổi chữ "YYYY-MM-DD" thành Date
const toDate = (text: string): Date => {
    const [year, month, day] = text.split("-").map(Number); // Tách 3 số
    return new Date (year, month - 1, day); // Tháng trong JS bắt đầu từ số 0
};

// Đổi "2026-12-30" thành "30/12/2026"
const formatDate = (text: string): string => text.split("-").reverse().join("/");

// Hôm nay theo giờ Việt Nam (kiểu "en-CA" cho ra dạng YYYY-MM-DD)
const getTodayInVietNam = (): string => 
    new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Ho_Chi_Minh" }).format(new Date());

export const InitializeSchedule = (elements: ScheduleElements): void => {
    const doctorId = Number(new URLSearchParams(window.location.search).get("doctorId")); // Lấy mã bác sĩ từ địa chỉ trang
    const today = getTodayInVietNam();
    const start = toDate(today);
    const lastDayOfMaXMonth = new Date(start.getFullYear(), start.getMonth() + MAX_MONTHS + 1, 0).getDate(); // Tháng cuối có mấy ngày
    const maxDate = toDateText(new Date(start.getFullYear(), start.getMonth() + MAX_MONTHS, Math.min(start.getDate(), lastDayOfMaXMonth))); // Ngày xa nhất được chọn

    let selectedDate = today; // Mặc định chọn hôm nay
    let selectedSlotId: number | null = null; // Chưa chọn giờ nào
    let showMonth = new Date(start.getFullYear(), start.getMonth(), 1); // Tháng đang xem trên lịch
    let slots: Slot[] = []; // Khung giờ của ngày đang chọn
    let doctorName = "";
    let hospital = "";
    let requestNumber = 0; // Đếm lần gọi, để bỏ qua kết quả cũ khi thay đổi ngày quá nhanh

    // Hiện thông báo; message rỗng thì ẩn
    const setStatus = (message: string, isError = false): void => {
        elements.status.textContent = message;
        elements.status.hidden = message === "";
        elements.status.classList.toggle("schedule-status--error", isError); // Lỗi thì màu đỏ
    };

    // Bỏ khung giờ đang chọn
    const clearSelection = (): void => {
        selectedSlotId = null;
        window.localStorage.removeItem(STORAGE_KEY);
        elements.nextButton.disabled = true; // Khóa nút "Tiếp tục"
    };

    // Vẽ các khung giờ bằng map
    const renderSlots = (): void => {
        const buttons = slots.map((slot) => {
            const button = document.createElement("button"); // Mỗi khung giờ là 1 nút
            button.type = "button";
            button.className = "slot";
            button.textContent = `${slot.startTime} - ${slot.endTime}`;
            button.disabled = !slot.isAvailable; // Đã đặt thì không bấm được
            button.classList.toggle("slot-booked", !slot.isAvailable); // Và làm mờ
            button.classList.toggle("slot--selected", slot.timeSlotId === selectedSlotId); // Đang chọn
            button.setAttribute("aria-pressed", String(slot.timeSlotId === selectedSlotId)); // Cho trình đọc màn hình
            button.addEventListener("click", () => {
                selectedSlotId = slot.timeSlotId; // Nhớ khung giờ
                const saved = { doctorId, date: selectedDate, timeSlotId: slot.timeSlotId }; // Gom dữ liệu
                window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved)); // Lưu cho bước 4
                elements.nextButton.disabled = false; // Mở nút "Tiếp tục"
                setStatus("");
                renderSlots(); // Vẽ lại để đổi viền
            });
            return button;
        });
        elements.slotGrid.replaceChildren(...buttons); // Xóa cũ gắn mới
    };

    // Vẽ lịch của tháng đang xem
    const renderCalendar = (): void => {
        const year = showMonth.getFullYear();
        const month = showMonth.getMonth();
        const emptyCount = new Date(year, month, 1).getDay(); // Số ô trống trước 1 ngày
        const dayCount = new Date(year, month + 1, 0).getDate(); // Số ngày trong tháng

        // Tạo các ô trống
        const emptyCells = Array.from({ length: emptyCount }, () => document.createElement("span"));

        // Tạo các nút ngày
        const dayButtons = Array.from({ length: dayCount }, (_, index) => {
            const dateText = toDateText(new Date(year, month, index + 1));
            const button = document.createElement("button");
            button.type = "button";
            button.className = "calendar__day";
            button.textContent = String(index + 1);
            button.disabled = dateText < today || dateText > maxDate; // Khóa ngày quá khứ và quá xa 
            button.classList.toggle("calendar__day--disabled", button.disabled);
            button.classList.toggle("calendar__day--selected", dateText === selectedDate);
            button.addEventListener("click", () => {
                selectedDate = dateText; // Đổi ngày
                renderCalendar(); // Tô ngày mới
                void loadSchedule(); // Tải lại khung giờ
            });
            return button;
        });

        elements.days.replaceChildren(...emptyCells, ...dayButtons);
        elements.monthLabel.textContent = `Tháng ${month + 1}, ${year}`;
        elements.previousMonth.disabled = toDateText(showMonth) <= today; // Không lùi về tháng cũ
        elements.nextMonth.disabled = toDateText(new Date(year, month + 1, 1)) > maxDate; // Không quá 3 tháng
    };

    // Gọi API và hiển thị kết quả
    const loadSchedule = async (): Promise<void> => {
        const currentRequest = ++requestNumber; // Số thứ tự lần gọi này
        clearSelection(); // Đổi ngày thì bỏ giờ đang chọn
        slots = [];
        renderSlots(); // Xóa giờ của ngày cũ
        elements.retryButton.hidden = true;
        const weekday = toDate(selectedDate).toLocaleDateString("vi-VN", { weekday: "long" }); // "Thứ tư"
        const prefix = selectedDate === today ? "Hôm nay · " : "";
        elements.dateLabel.textContent = `${prefix}${weekday}, ${formatDate(selectedDate)}`;
        setStatus("Đang tải khung giờ..."); // Trạng thái loading

        try {
            const data = await getSchedule(doctorId, selectedDate);
            if (currentRequest !== requestNumber) return; // Đã đổi ngày khác thì bỏ qua

            slots = data.schedule.slots;
            doctorName = data.name;
            hospital = data.hospital;
            elements.doctorName.textContent =`BS. ${data.name}`;
            elements.avatar.textContent = data.name.split(" ").slice(-2).map((word) => word.charAt(0)).join(""); // Chữ viết tắt
            elements.remaining.textContent = `Còn ${data.remainingDaysInMonth} ngày trong tháng`;
            elements.facility.replaceChildren(new Option(data.hospital, data.hospital)); // Đồ cơ sở khám
            renderSlots();
            setStatus(slots.length === 0 ? "Bác sĩ không có lịch trong ngày này" : " "); // Trạng thái rỗng
        } catch (error) {
            if (currentRequest !== requestNumber) return;
            const notFound = error instanceof ScheduleApiError && error.status === 404;
            setStatus(notFound ? "Không tìm thấy được bác sĩ." : "Không tải được lịch khám.", true); // Trạng thái lỗi
            elements.retryButton.hidden = false; // Hiện nút thử lại
            elements.doctorName.textContent = "Chưa có thông tin bác sĩ" // Thay chữ "Đang tải..."
        }
    };

    // Lấy chuyên khoa từ bác sĩ đã chọn ở bước 2
    const savedDoctor = JSON.parse(window.localStorage.getItem("selected_doctor") ?? "null");
    elements.specialty.textContent = savedDoctor?.doctorId === doctorId ? savedDoctor.specialty: "";

    elements.calendarNote.textContent = `Chỉ chọn được từ hôm nay (${formatDate(today)}) đến ${formatDate(maxDate)}.`;
    
    elements.previousMonth.addEventListener("click", () => {
        showMonth = new Date (showMonth.getFullYear(), showMonth.getMonth() - 1, 1); // Lùi 1 tháng
        renderCalendar();
    });
    elements.nextMonth.addEventListener("click", () => {
        showMonth = new Date (showMonth.getFullYear(), showMonth.getMonth() + 1, 1); // Tới tháng 1
        renderCalendar();
    });
    elements.retryButton.addEventListener("click", () => void loadSchedule()); // Thử lại
    elements.backButton.addEventListener("click", () => { window.location.href = "doctor.html"; }); // Về bước 2
    elements.nextButton.addEventListener("click", () => {
        const selectedSlot = slots.find((slot) => slot.timeSlotId === selectedSlotId);
        if (!selectedSlot) {
            setStatus("Vui lòng chọn khung giờ khám.", true);
            return;
        }

        const saved = {
            doctorId,
            doctorName,
            specialty: elements.specialty.textContent ?? "",
            hospital,
            facility: elements.facility.value,
            date: selectedDate,
            timeSlotId: selectedSlot.timeSlotId,
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
            visitType: elements.visitType.value,
            reason: elements.reason.value.trim(),
            note: elements.note.value.trim(),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        window.location.href = `confirmation.html?doctorId=${doctorId}`;
    });

    renderCalendar(); // Vẽ lịch lần đầu
    void loadSchedule(); // Tải khung giờ hôm nay
};
