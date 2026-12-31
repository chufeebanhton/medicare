export interface Hospital {
    id: number;
    name: string;
    address: string;
    description: string;
}

interface HospitalListResponse {
    data: Hospital[];
    message: string;
}

export class HospitalApiError extends Error {
    constructor(message: string, readonly status?: number) {
        super(message);
        this.name = "HospitalApiError";
    }
}

export const getHospitals = async (): Promise<Hospital[]> => {
    const response = await fetch("/api/v1/hospitals", {
        headers: { Accept: "application/json" },
    });
    const payload = await response.json().catch(() => null) as HospitalListResponse | null;

    if (!response.ok) {
        throw new HospitalApiError(payload?.message ?? "Không thể tải danh sách cơ sở y tế.", response.status);
    }

    if (!payload || !Array.isArray(payload.data)) {
        throw new HospitalApiError("Dữ liệu cơ sở y tế không hợp lệ.", response.status);
    }

    return payload.data;
};
