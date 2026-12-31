export const DOCTOR_SORT_VALUES = ["default", "price_asc", "price_desc"] as const;
export type DoctorSort = (typeof DOCTOR_SORT_VALUES)[number];

export const getDoctorSortValue = (value: string | null): DoctorSort =>
    DOCTOR_SORT_VALUES.find((sort) => sort === value) ?? "default";

export const bindDoctorSort = (
    select: HTMLSelectElement,
    onChange: (sort: DoctorSort) => void,
): void => {
    select.addEventListener("change", () => onChange(getDoctorSortValue(select.value)));
};
