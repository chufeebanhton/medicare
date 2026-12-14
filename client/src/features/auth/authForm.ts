import type { AuthElements } from "./authElements";
import { LoginApiError, login } from "./authApi";

export const initializeAuthForm = (elements: AuthElements): void => {
    elements.authForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!elements.authForm.reportValidity() || elements.submitButton.disabled) {
            return;
        }

        elements.message.textContent = "";
        elements.message.classList.remove("form-message--success");
        elements.submitButton.disabled = true;
        elements.submitLabel.textContent = "Đang đăng nhập...";

        void login(elements.identifierInput.value.trim(), elements.passwordInput.value)
            .then(() => {
                elements.message.textContent = "Đăng nhập thành công.";
                elements.message.classList.add("form-message--success");
            })
            .catch((error: unknown) => {
                elements.message.textContent = error instanceof LoginApiError
                    ? error.message
                    : "Đã xảy ra lỗi khi đăng nhập. Vui lòng thử lại.";
                elements.message.classList.remove("form-message--success");
            })
            .finally(() => {
                elements.submitButton.disabled = false;
                elements.submitLabel.textContent = "Đăng nhập";
            });
    });
};
