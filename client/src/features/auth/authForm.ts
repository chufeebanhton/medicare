import type { AuthElements } from "./authElements";
import type { AuthMode } from "./authMode";
import type { AuthFormValidator } from "./authValidation";

export const initializeAuthForm = (
    elements: AuthElements,
    getMode: () => AuthMode,
    validateForm: AuthFormValidator,
): void => {
    elements.authForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        elements.message.textContent = getMode() === "login"
            ? "Chức năng đăng nhập chưa được kết nối."
            : "Chức năng đăng ký chưa được kết nối.";
    });
};
