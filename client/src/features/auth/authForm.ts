import type { AuthElements } from "./authElements";
import type { AuthMode } from "./authMode";
import type { AuthFormValidator } from "./authValidation";
import {
    ACCESS_TOKEN_STORAGE_KEY,
    AuthApiError,
    isGender,
    loginAccount,
    registerAccount,
} from "./authApi";

const API_ERROR_MESSAGES: Record<string, string> = {
    "Invalid email or password": "Email hoặc mật khẩu không chính xác.",
    "Email and password are required": "Vui lòng nhập email và mật khẩu.",
    "Unexpected login response status": "Máy chủ trả về phản hồi đăng nhập không hợp lệ.",
    "Email already exists": "Email đã được đăng ký.",
    "Phone number already exists": "Số điện thoại đã được sử dụng.",
    "Invalid phone number": "Số điện thoại không đúng định dạng (cần 10 chữ số).",
    "Invalid gender": "Vui lòng chọn giới tính hợp lệ.",
    "Invalid date of birth": "Ngày sinh không hợp lệ.",
    "Date of birth cannot be in the future": "Ngày sinh không thể ở tương lai.",
    "Invalid email": "Email không đúng định dạng.",
    "Password must be at least 8 characters": "Mật khẩu phải có ít nhất 8 ký tự.",
    "Invalid registration body": "Dữ liệu đăng ký không hợp lệ.",
    "Full name, email, password, phone number, gender and date of birth are required":
        "Vui lòng điền đầy đủ các trường bắt buộc.",
    "Internal server error": "Máy chủ gặp sự cố. Vui lòng thử lại sau.",
    "Unable to connect to the server": "Không thể kết nối máy chủ. Vui lòng thử lại.",
    "The server returned an invalid response": "Máy chủ trả về phản hồi không hợp lệ.",
    "Unexpected registration response status": "Máy chủ trả về trạng thái đăng ký không hợp lệ.",
};

function getInvalidElement(
    message: string,
    elements: AuthElements,
): HTMLElement | null {
    switch (message) {
        case "Email already exists":
            return elements.emailInput;
        case "Phone number already exists":
        case "Invalid phone number":
            return elements.phoneInput;
        case "Invalid date of birth":
        case "Date of birth cannot be in the future":
            return elements.calendar.birthDateInput;
        case "Invalid gender":
            return elements.genderInputs[0] ?? elements.genderField;
        default:
            return null;
    }
}

export const initializeAuthForm = (
    elements: AuthElements,
    getMode: () => AuthMode,
    validateForm: AuthFormValidator,
): void => {
    let firstInvalidElement: HTMLElement | null = null;
    let returnFocusElement: HTMLElement | null = null;

    const closeErrorDialog = (restoreFocus: boolean): void => {
        elements.errorDialog.modal.hidden = true;

        if (restoreFocus) {
            returnFocusElement?.focus();
        }
    };

    const showErrorDialog = (
        messages: string[],
        invalidElement: HTMLElement | null,
    ): void => {
        firstInvalidElement = invalidElement;
        returnFocusElement = document.activeElement instanceof HTMLElement
            ? document.activeElement
            : elements.submitButton;
        elements.errorDialog.title.textContent = "Đăng ký không thành công";
        elements.errorDialog.description.textContent =
            "Vui lòng kiểm tra lại các thông tin không hợp lệ:";
        elements.errorDialog.list.replaceChildren(
            ...messages.map((message) => {
                const item = document.createElement("li");
                item.textContent = message;
                return item;
            }),
        );
        elements.errorDialog.modal.hidden = false;
        elements.errorDialog.closeButton.focus();
    };

    const closeAndReviewErrors = (): void => {
        const target = firstInvalidElement;
        closeErrorDialog(false);

        if (target) {
            target.scrollIntoView({ behavior: "smooth", block: "center" });
            target.focus();
        } else {
            elements.submitButton.focus();
        }
    };

    elements.errorDialog.closeButton.addEventListener("click", () => {
        closeErrorDialog(true);
    });
    elements.errorDialog.reviewButton.addEventListener("click", closeAndReviewErrors);
    elements.errorDialog.modal.addEventListener("click", (event) => {
        if (event.target === elements.errorDialog.modal) {
            closeErrorDialog(true);
        }
    });
    elements.errorDialog.dialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeErrorDialog(true);
        }
    });

    elements.authForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const mode = getMode();
        const validation = validateForm(mode);
        if (validation.errors.length > 0) {
            if (mode === "register") {
                showErrorDialog(validation.errors, validation.firstInvalidElement);
            } else {
                elements.message.textContent = validation.errors.join(" ");
            }
            return;
        }

        elements.message.textContent = "";
        elements.message.classList.remove("form-message--success");

        if (mode === "login") {
            elements.submitButton.disabled = true;
            elements.registerTab.disabled = true;
            elements.loginTab.disabled = true;
            elements.submitLabel.textContent = "Đang đăng nhập...";

            try {
                const accessToken = await loginAccount({
                    email: elements.phoneInput.value.trim(),
                    password: elements.passwordInput.value,
                });
                window.sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
                window.location.replace("/selectDoctor.html");
            } catch (error) {
                if (!(error instanceof AuthApiError)) {
                    throw error;
                }

                elements.message.textContent =
                    API_ERROR_MESSAGES[error.message] ?? "Đăng nhập không thành công. Vui lòng thử lại.";
            } finally {
                elements.submitButton.disabled = false;
                elements.registerTab.disabled = false;
                elements.loginTab.disabled = false;
                elements.submitLabel.textContent = "Đăng nhập";
            }

            return;
        }

        const selectedGender = elements.genderInputs.find((input) => input.checked)?.value;
        if (!selectedGender || !isGender(selectedGender)) {
            showErrorDialog(
                ["Vui lòng chọn giới tính hợp lệ."],
                elements.genderInputs[0] ?? elements.genderField,
            );
            return;
        }

        const request = {
            fullName: elements.fullNameInput.value.trim(),
            email: elements.emailInput.value.trim(),
            password: elements.passwordInput.value,
            phoneNumber: elements.phoneInput.value.trim(),
            gender: selectedGender,
            dateOfBirth: elements.calendar.birthDateValue.value,
        };

        elements.submitButton.disabled = true;
        elements.registerTab.disabled = true;
        elements.loginTab.disabled = true;
        elements.submitLabel.textContent = "Đang đăng ký...";

        try {
            await registerAccount(request);
            elements.passwordInput.value = "";
            elements.confirmPasswordInput.value = "";
            window.location.assign("/auth.html?mode=login&registered=1");
        } catch (error) {
            if (!(error instanceof AuthApiError)) {
                throw error;
            }

            const friendlyMessage = API_ERROR_MESSAGES[error.message] ?? error.message;
            const invalidElement = getInvalidElement(error.message, elements);

            invalidElement?.setAttribute("aria-invalid", "true");
            showErrorDialog([friendlyMessage], invalidElement);
        } finally {
            elements.submitButton.disabled = false;
            elements.registerTab.disabled = false;
            elements.loginTab.disabled = false;
            elements.submitLabel.textContent = "Đăng ký tài khoản";
        }
    });
};
