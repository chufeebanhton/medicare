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

// Mô phỏng GET api/doctor/?page=...&limit=...
export async function getDoctors(page:number = 1, limit: number = 4): Promise<DoctorListResponse | undefined> {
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
}