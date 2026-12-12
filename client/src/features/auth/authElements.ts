import type { CalendarElements } from "./components/calendar";

export interface AuthErrorDialogElements {
    modal: HTMLDivElement;
    dialog: HTMLElement;
    title: HTMLHeadingElement;
    description: HTMLParagraphElement;
    list: HTMLUListElement;
    closeButton: HTMLButtonElement;
    reviewButton: HTMLButtonElement;
}

export interface AuthElements {
    authForm: HTMLFormElement;
    fullNameInput: HTMLInputElement;
    phoneInput: HTMLInputElement;
    phoneLabelText: HTMLSpanElement;
    emailInput: HTMLInputElement;
    passwordInput: HTMLInputElement;
    confirmPasswordInput: HTMLInputElement;
    termsAgreementInput: HTMLInputElement;
    genderField: HTMLFieldSetElement;
    genderInputs: HTMLInputElement[];
    submitButton: HTMLButtonElement;
    modeTabs: HTMLDivElement;
    registerTab: HTMLButtonElement;
    loginTab: HTMLButtonElement;
    patientLoginButton: HTMLButtonElement;
    pageTitle: HTMLHeadingElement;
    submitLabel: HTMLSpanElement;
    message: HTMLParagraphElement;
    registerOnlyFields: HTMLElement[];
    registerRequiredInputs: HTMLInputElement[];
    errorDialog: AuthErrorDialogElements;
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
    fullNameInput: requireElement<HTMLInputElement>("#full-name"),
    phoneInput: requireElement<HTMLInputElement>("#phone"),
    phoneLabelText: requireElement<HTMLSpanElement>("#phone-label-text"),
    emailInput: requireElement<HTMLInputElement>("#email"),
    passwordInput: requireElement<HTMLInputElement>("#password"),
    confirmPasswordInput: requireElement<HTMLInputElement>("#confirm-password"),
    termsAgreementInput: requireElement<HTMLInputElement>("#terms-agreement"),
    genderField: requireElement<HTMLFieldSetElement>(".gender-field"),
    genderInputs: Array.from(document.querySelectorAll<HTMLInputElement>('input[name="gender"]')),
    submitButton: requireElement<HTMLButtonElement>('#auth-form button[type="submit"]'),
    modeTabs: requireElement<HTMLDivElement>(".mode-tabs"),
    registerTab: requireElement<HTMLButtonElement>("#register-tab"),
    loginTab: requireElement<HTMLButtonElement>("#login-tab"),
    patientLoginButton: requireElement<HTMLButtonElement>("#patient-login"),
    pageTitle: requireElement<HTMLHeadingElement>("#page-title"),
    submitLabel: requireElement<HTMLSpanElement>("#submit-label"),
    message: requireElement<HTMLParagraphElement>("#form-message"),
    registerOnlyFields: Array.from(document.querySelectorAll<HTMLElement>("[data-register-only]")),
    registerRequiredInputs: Array.from(document.querySelectorAll<HTMLInputElement>("[data-register-required]")),
    errorDialog: {
        modal: requireElement<HTMLDivElement>("#auth-error-modal"),
        dialog: requireElement<HTMLElement>("#auth-error-dialog"),
        title: requireElement<HTMLHeadingElement>("#auth-error-title"),
        description: requireElement<HTMLParagraphElement>("#auth-error-description"),
        list: requireElement<HTMLUListElement>("#auth-error-list"),
        closeButton: requireElement<HTMLButtonElement>("#auth-error-close"),
        reviewButton: requireElement<HTMLButtonElement>("#auth-error-review"),
    },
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
