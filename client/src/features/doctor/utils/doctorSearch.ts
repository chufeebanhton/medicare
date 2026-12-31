export const bindDoctorSearch = (
    input: HTMLInputElement,
    onSearch: (name: string) => void,
    delay = 300,
): void => {
    let timeoutId: number | undefined;

    input.addEventListener("input", () => {
        window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => onSearch(input.value.trim()), delay);
    });
};
