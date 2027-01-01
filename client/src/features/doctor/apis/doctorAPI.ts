import type { DoctorSort } from "../utils/doctorSort";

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

// Fetch danh sách bác sĩ; các bộ lọc được gửi dưới dạng query params nếu có giá trị.
export async function getDoctors(
    page = 1,
    limit = 4,
    name = "",
    hospitalId: number | null = null,
    specialtyId: number | null = null,
    sort: DoctorSort = "default",
): Promise<DoctorListResponse> {
    const query = new URLSearchParams({ page: String(page), limit: String(limit) });
    const keyword = name.trim();
    if (keyword) query.set("name", keyword);
    if (hospitalId !== null) query.set("hospitalId", String(hospitalId));
    if (specialtyId !== null) query.set("specialtyId", String(specialtyId));
    if (sort !== "default") query.set("sort", sort);

    const response = await fetch(`/api/v1/doctors?${query.toString()}`, {
        headers: { Accept: "application/json" },
    });

    const payload = await response.json().catch(() => null) as Partial<DoctorListResponse> & {
        message?: string;
    } | null;

    if (!response.ok) {
        throw new DoctorApiError(payload?.message ?? "Không thể tải danh sách bác sĩ.", response.status);
    }

    if (!payload || !Array.isArray(payload.data) || !payload.meta) {
        throw new DoctorApiError("Dữ liệu danh sách bác sĩ không hợp lệ.", response.status);
    }

    return { data: payload.data, meta: payload.meta };
}
