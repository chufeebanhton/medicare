export const getDoctorPageFromUrl = (): number => {
    const page = Number(new URLSearchParams(window.location.search).get("page"));
    return Number.isInteger(page) && page >= 1 ? page : 1;
};

export const updateDoctorPageUrl = (page: number): void => {
    const url = new URL(window.location.href);
    url.searchParams.set("page", String(page));
    window.history.pushState({}, "", url);
};
