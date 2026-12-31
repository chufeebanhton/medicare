export const getDoctorPageFromUrl = (): number => {
    const page = Number(new URLSearchParams(window.location.search).get("page"));
    return Number.isInteger(page) && page >= 1 ? page : 1;
};

export const getDoctorNameFromUrl = (): string =>
    new URLSearchParams(window.location.search).get("name")?.trim() ?? "";

export const updateDoctorPageUrl = (page: number): void => {
    const url = new URL(window.location.href);
    url.searchParams.set("page", String(page));
    window.history.pushState({}, "", url);
};

export const updateDoctorSearchUrl = (page: number, name: string): void => {
    const url = new URL(window.location.href);
    url.searchParams.set("page", String(page));
    if (name) url.searchParams.set("name", name);
    else url.searchParams.delete("name");
    window.history.replaceState({}, "", url);
};
