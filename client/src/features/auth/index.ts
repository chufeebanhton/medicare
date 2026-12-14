import { initializeAuthForm } from "./authForm";
import { getAuthElements } from "./authElements";
import { initializeAuthMode } from "./authMode";
import { initializeAuthValidation } from "./authValidation";
import { initializeCalendar } from "./components/calendar";

export const initializeAuth = (): void => {
    const elements = getAuthElements();
    const calendar = initializeCalendar(elements.calendar);
    const getMode = initializeAuthMode(elements, calendar);
    const validateForm = initializeAuthValidation(
        elements.authForm,
        elements.passwordInput,
        elements.confirmPasswordInput,
    );

    initializeAuthForm(elements, getMode, validateForm);
};
