import type { Hospital } from "../apis/hospitalAPI";

export const renderHospitalOptions = (
    select: HTMLSelectElement,
    hospitals: Hospital[],
): void => {
    const options = [
        new Option("Tất cả cơ sở y tế", ""),
        ...hospitals.map((hospital) => new Option(hospital.name, String(hospital.id))),
    ];

    select.replaceChildren(...options);
};
