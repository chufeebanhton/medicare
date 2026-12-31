// Dữ liệu mẫu cho màn hình chọn bác sĩ.
// Khi Backend hoàn thành API, mình chỉ cần thay hàm getDoctors() bằng fetch API.

export interface LastAppointment {
    appointmentId: number;
    date: string;
    startTime: string;
}


export interface Doctor {
    id: number;
    fullName: string;
    degree: string;
    practicingSince: number;
    specialty: string;
    consultationFee: number
    nearestSlot: string;
}

export interface DoctorListResponse {
    data: Doctor[];
    meta: {
        timestamp: string;
        page: number;
        limit: number;
        total: number;
    };
}

export class DoctorApiError extends Error {
    constructor(message: string, readonly status?: number) {
        super(message);
        this.name = "DoctorApiErro";
    }
}

// Danh sách bác sĩ mẫu theo JSON của task DEV-114.
// const mockDoctors: Doctor[] = [
//    { doctorId: 12, name: "Nguyễn Văn A", specialty: "Tim mạch", degree: "Thạc sĩ", experienceYears: 10, price: 300000, lastAppointment: { appointmentId: 87, date: "2026-12-10", startTime: "09:30" }, nearestAvailableSlot: { timeSlotId: 4521, startTime: "14:00" } },
//     { doctorId: 13, name: "Trần Thị B", specialty: "Nhi khoa", degree: "Bác sĩ chuyên khoa I", experienceYears: 8, price: 250000, lastAppointment: null, nearestAvailableSlot: { timeSlotId: 4522, startTime: "15:00" } },
//     { doctorId: 14, name: "Lê Hoàng C", specialty: "Da liễu", degree: "Tiến sĩ", experienceYears: 12, price: 400000, lastAppointment: { appointmentId: 91, date: "2026-11-22", startTime: "10:00" }, nearestAvailableSlot: null },
//     { doctorId: 15, name: "Phạm Minh D", specialty: "Tai Mũi Họng", degree: "Thạc sĩ", experienceYears: 7, price: 280000, lastAppointment: null, nearestAvailableSlot: { timeSlotId: 4524, startTime: "16:30" } },
//     { doctorId: 16, name: "Võ Thu E", specialty: "Sản phụ khoa", degree: "Bác sĩ chuyên khoa II", experienceYears: 15, price: 350000, lastAppointment: { appointmentId: 102, date: "2026-12-02", startTime: "08:30" }, nearestAvailableSlot: { timeSlotId: 4525, startTime: "13:30" } },
//     { doctorId: 17, name: "Đặng Quốc F", specialty: "Cơ xương khớp", degree: "Thạc sĩ", experienceYears: 9, price: 320000, lastAppointment: null, nearestAvailableSlot: null },
//     { doctorId: 18, name: "Bùi Ngọc G", specialty: "Nội tổng quát", degree: "Bác sĩ chuyên khoa I", experienceYears: 6, price: 200000, lastAppointment: { appointmentId: 108, date: "2026-10-18", startTime: "14:30" }, nearestAvailableSlot: { timeSlotId: 4527, startTime: "09:00" } },
//     { doctorId: 19, name: "Hoàng Gia H", specialty: "Thần kinh", degree: "Tiến sĩ", experienceYears: 14, price: 450000, lastAppointment: null, nearestAvailableSlot: { timeSlotId: 4528, startTime: "10:30" } },
//     { doctorId: 20, name: "Đỗ Thanh I", specialty: "Tim mạch", degree: "Thạc sĩ", experienceYears: 11, price: 330000, lastAppointment: { appointmentId: 115, date: "2026-12-01", startTime: "11:00" }, nearestAvailableSlot: null },
//     { doctorId: 21, name: "Ngô Mai K", specialty: "Nhi khoa", degree: "Bác sĩ chuyên khoa I", experienceYears: 5, price: 220000, lastAppointment: null, nearestAvailableSlot: { timeSlotId: 4530, startTime: "11:30" } },
//     { doctorId: 22, name: "Dương Anh L", specialty: "Da liễu", degree: "Thạc sĩ", experienceYears: 13, price: 380000, lastAppointment: { appointmentId: 121, date: "2026-09-12", startTime: "15:00" }, nearestAvailableSlot: { timeSlotId: 4531, startTime: "13:00" } },
//     { doctorId: 23, name: "Mai Quốc M", specialty: "Nội tổng quát", degree: "Bác sĩ chuyên khoa I", experienceYears: 4, price: 180000, lastAppointment: null, nearestAvailableSlot: null },
// ];

// const wait = (miliseconds: number): Promise<void> =>
    // new Promise((resolve) => window.setTimeout(resolve, miliseconds));

// Mô phỏng GET api/doctor/?page=...&limit=...
export async function getDoctors(page:number = 1, limit: number = 4): Promise<DoctorListResponse | undefined> {
    // await wait(350);

    // const total = mockDoctors.length; //Tổng số bác sĩ
    // const start = (page - 1) * limit; // Vị trí bắt đầu trang: Trang 1 > 0, trang 2 > 4.

    /** @todo_Viết_fetch_ở_đây */
    let payload;
    try {
        const response = await fetch(`/api/v1/doctors?page=${page}&limit=${limit}`, 
            {
                headers: {
                    "Content-Type": "application/json",
                }
            }
        );
        payload = await response.json();
        return {
            data: payload.data,
            meta: payload.meta
        }
    } catch (error) {
        console.error(error);
    }

    // return {
        // data: mockDoctors.slice(start, start + limit), // Cắt đúng số trang của bác sĩ này
        // pagination: { page, limit, total }, // Thông tin để vẽ trang x / y
    // };
}