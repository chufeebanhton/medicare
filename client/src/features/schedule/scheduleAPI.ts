// File này chỉ lo LẤY DỮ LIỆU lịch khám (hiện đang là dữ liệu giả)
import { getDoctors } from "../doctor/doctorAPI"; // Dùng lại danh sách bác sĩ giả để lấy đúng tên

// Kiểu của 1 khung giờ
export interface Slot {
    timeSlotId: number;
    startTime: string;
    endTime: string;
    isAvailable: boolean; // true = còn trống, false = đã có người đặt
};

// Kiểu dữ liệu API trả về (theo DEV-116)
export interface ScheduleResponse {
    doctorId: number;
    name: string;
    remainingDaysInMonth: number;
    schedule: {date: string, slots: Slot[] };
    hospital: string;
}

// Lỗi có kèm mã status (404, 500...)
export class ScheduleApiError extends Error {
    constructor(readonly status: number) {
        super (`Schedule API error ${status}`); // Nội dung của lỗi
    }
}

// Giờ bắt đầu, giờ kết thúc, còn trống hay không.
const mockTimes: [string, string, boolean][] = [
    ["08:00", "08:30", false],
    ["08:30", "09:00", true],
    ["09:00", "09:30", true],
    ["09:30", "10:00", false],
    ["14:00", "14:30", true],
    ["14:30", "15:00", true],
];

// Mô phỏng GET /api/v1/appointment?doctorId={doctorId}&schedule={YYYY-MM-DD}
export async function getSchedule(doctorId: number, date: string): Promise<ScheduleResponse> {
    const { data } = await getDoctors(1, 100); // Hàm này đã chờ 0,35 giây nên thấy được loading
    const doctor = data.find((item) => item.doctorId === doctorId); // Tìm bác sĩ theo mã

    // Thêm &error = 1 vào địa chỉ trang để thử trạng thái lỗi
    if (new URLSearchParams(window.location.search).has("error")) throw new ScheduleApiError(500);
    if (!doctor) throw new ScheduleApiError(404); // Trả lỗi không có bác sĩ này

    const [year, month, day] = date.split("-").map(Number); // Tách "2026-12-30" thành 3 số
    const isSunday = new Date(year, month - 1, day).getDay() === 0; // 0 = Ngày Chủ Nhật
    const daysInMonth = new Date(year, month, 0).getDate(); // Tháng có mấy ngày

    // Giả sử Chủ Nhật bác sĩ nghĩ, trả mảng rỗng để thử trạng thái rỗng
    const slots: Slot[] = isSunday
        ? []
        : mockTimes.map(([startTime, endTime, isAvailable], index) => ({
            timeSlotId: Number(date.replaceAll("-", "")) * 100 + index, // Mã giả, mỗi ngày 1 khác
            startTime,
            endTime, 
            isAvailable,
        }));

    return {
        doctorId,
        name: doctor.name,
        remainingDaysInMonth: daysInMonth - day, // Ví dụ 31 - 28 = 3
        schedule: { date, slots },
        hospital: "Phòng khám trung tâm - 123 Nguyễn Văn Linh",
    };

    // KHI CÓ API THẬT: Xóa phần mock ở trên và dùng đoạn này
    // const response = await fetch (`api/v1/appointment?doctorId=${doctorId}&schedule=${date}`);
    // if (!response.ok) throw new ScheduleApiError(response.status);
    // return response.json();
}