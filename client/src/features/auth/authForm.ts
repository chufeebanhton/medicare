import type { AuthElements } from "./authElements";
import type { AuthMode } from "./authMode";
import type { AuthFormValidator } from "./authValidation";
import { LoginApiError, login } from "./authApi";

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

        if (getMode() !== "login") {
            elements.message.textContent = "Chức năng đăng ký chưa được kết nối.";
            return;
        }

        elements.message.textContent = "";
        elements.submitButton.disabled = true;
        elements.submitLabel.textContent = "Đang đăng nhập...";

        void login(elements.phoneInput.value.trim(), elements.passwordInput.value)
            .then(() => {
                window.location.assign("/doctor.html");
            })
            .catch((error: unknown) => {
                elements.message.textContent = error instanceof LoginApiError
                    ? error.message
                    : "Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.";
            })
            .finally(() => {
                elements.submitButton.disabled = false;
                elements.submitLabel.textContent = "Đăng nhập";
            });
    });
};
