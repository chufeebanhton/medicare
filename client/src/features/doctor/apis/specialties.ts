// GET /api/v1/specialties, theo hợp đồng openapi.yaml

export type Specialty = {
    id: number;
    specialtyName: string;
    totalDoctors: number;
};

type BaseResponse<T> = {
    status: string;
    message: string;
    data: T;
    meta: { timestamp: string };
};

export async function getSpecialties(): Promise<Specialty[]> {
    // Đường dẫn tương đối để đi qua proxy của Vite
    const res = await fetch("/api/v1/specialties");

    if (!res.ok) {
        const error = await res.json().catch(() => null);
        throw new Error(error?.message ?? `Lỗi ${res.status}`);
    }

    const body: BaseResponse<Specialty[]> = await res.json();
    return body.data;
}