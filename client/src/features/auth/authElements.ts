import type { CalendarElements } from "./components/calendar";

export interface AuthElements {
    authForm: HTMLFormElement;
    phoneInput: HTMLInputElement;
    phoneLabelText: HTMLSpanElement;
    passwordInput: HTMLInputElement;
    confirmPasswordInput: HTMLInputElement;
    modeTabs: HTMLDivElement;
    registerTab: HTMLButtonElement;
    loginTab: HTMLButtonElement;
    patientLoginButton: HTMLButtonElement;
    pageTitle: HTMLHeadingElement;
    submitLabel: HTMLSpanElement;
    submitButton: HTMLButtonElement;
    message: HTMLParagraphElement;
    registerOnlyFields: HTMLElement[];
    registerRequiredInputs: HTMLInputElement[];
    calendar: CalendarElements;
}

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error(`Missing required login page element: ${selector}`);
    }

    return element;
};

export const getAuthElements = (): AuthElements => ({
    authForm: requireElement<HTMLFormElement>("#auth-form"),
    phoneInput: requireElement<HTMLInputElement>("#phone"),
    phoneLabelText: requireElement<HTMLSpanElement>("#phone-label-text"),
    passwordInput: requireElement<HTMLInputElement>("#password"),
    confirmPasswordInput: requireElement<HTMLInputElement>("#confirm-password"),
    modeTabs: requireElement<HTMLDivElement>(".mode-tabs"),
    registerTab: requireElement<HTMLButtonElement>("#register-tab"),
    loginTab: requireElement<HTMLButtonElement>("#login-tab"),
    patientLoginButton: requireElement<HTMLButtonElement>("#patient-login"),
    pageTitle: requireElement<HTMLHeadingElement>("#page-title"),
    submitLabel: requireElement<HTMLSpanElement>("#submit-label"),
    submitButton: requireElement<HTMLButtonElement>("#auth-form button[type='submit']"),
    message: requireElement<HTMLParagraphElement>("#form-message"),
    registerOnlyFields: Array.from(document.querySelectorAll<HTMLElement>("[data-register-only]")),
    registerRequiredInputs: Array.from(document.querySelectorAll<HTMLInputElement>("[data-register-required]")),
    calendar: {
        datePicker: requireElement<HTMLDivElement>("#birth-date-picker"),
        birthDateInput: requireElement<HTMLInputElement>("#birth-date"),
        birthDateValue: requireElement<HTMLInputElement>("#birth-date-value"),
        popup: requireElement<HTMLDivElement>("#birth-date-calendar"),
        trigger: requireElement<HTMLButtonElement>("#calendar-trigger"),
        monthLabel: requireElement<HTMLElement>("#calendar-month"),
        yearSelect: requireElement<HTMLSelectElement>("#calendar-year"),
        daysContainer: requireElement<HTMLDivElement>("#calendar-days"),
        previousMonthButton: requireElement<HTMLButtonElement>("#previous-month"),
        nextMonthButton: requireElement<HTMLButtonElement>("#next-month"),
    },
});
