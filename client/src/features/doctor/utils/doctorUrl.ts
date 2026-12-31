export const getDoctorPageFromUrl = (): number => {
    const page = Number(new URLSearchParams(window.location.search).get("page"));
    return Number.isInteger(page) && page >= 1 ? page : 1;
};

export const getDoctorNameFromUrl = (): string =>
    new URLSearchParams(window.location.search).get("name")?.trim() ?? "";

export const getDoctorHospitalIdFromUrl = (): number | null => {
    const value = new URLSearchParams(window.location.search).get("hospitalId");
    if (!value) return null;

    const hospitalId = Number(value);
    return Number.isSafeInteger(hospitalId) && hospitalId > 0 ? hospitalId : null;
};

export const getDoctorSpecialtyIdFromUrl = (): number | null => {
    const value = new URLSearchParams(window.location.search).get("specialtyId");
    if (!value) return null;

    const specialtyId = Number(value);
    return Number.isSafeInteger(specialtyId) && specialtyId > 0 ? specialtyId : null;
};

export const updateDoctorPageUrl = (page: number): void => {
    const url = new URL(window.location.href);
    url.searchParams.set("page", String(page));
    window.history.pushState({}, "", url);
};

export const updateDoctorSearchUrl = (
    page: number,
    name: string,
    hospitalId: number | null = null,
    specialtyId: number | null = null,
): void => {
    const url = new URL(window.location.href);
    url.searchParams.set("page", String(page));
    if (name) url.searchParams.set("name", name);
    else url.searchParams.delete("name");
    if (hospitalId !== null) url.searchParams.set("hospitalId", String(hospitalId));
    else url.searchParams.delete("hospitalId");
    if (specialtyId !== null) url.searchParams.set("specialtyId", String(specialtyId));
    else url.searchParams.delete("specialtyId");
    window.history.replaceState({}, "", url);
};
