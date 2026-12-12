import { initializeAuthForm } from "./authForm";
import { getAuthElements } from "./authElements";
import { ACCESS_TOKEN_STORAGE_KEY } from "./authApi";
import { initializeAuthMode } from "./authMode";
import { initializeAuthValidation } from "./authValidation";
import { initializeCalendar } from "./components/calendar";

export const initializeAuth = (): void => {
    let isRedirecting = false;
    const redirectAuthenticatedUser = (): void => {
        if (
            isRedirecting ||
            !window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
        ) {
            return;
        }

        isRedirecting = true;
        window.location.replace("/selectDoctor.html");
    };

    window.addEventListener("pageshow", redirectAuthenticatedUser);
    if (window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)) {
        redirectAuthenticatedUser();
        return;
    }

    const elements = getAuthElements();
    const calendar = initializeCalendar(elements.calendar);
    const searchParams = new URLSearchParams(window.location.search);
    const initialMode = searchParams.get("mode") === "login" ? "login" : "register";
    const getMode = initializeAuthMode(elements, calendar, initialMode);

    if (initialMode === "login" && searchParams.get("registered") === "1") {
        elements.message.textContent = "Đăng ký thành công. Vui lòng đăng nhập.";
        elements.message.classList.add("form-message--success");
    }

    const validateForm = initializeAuthValidation(elements);

    initializeAuthForm(elements, getMode, validateForm);
};
