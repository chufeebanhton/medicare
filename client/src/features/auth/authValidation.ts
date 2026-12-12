import type { AuthElements } from "./authElements";
import type { AuthMode } from "./authMode";
import { isGender } from "./authApi";

export interface AuthValidationResult {
    errors: string[];
    firstInvalidElement: HTMLElement | null;
}

export type AuthFormValidator = (mode: AuthMode) => AuthValidationResult;

function isValidDateOfBirth(value: string): boolean {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    const daysInMonth = [
        31,
        isLeapYear ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31,
    ][month - 1];

    if (!daysInMonth || day < 1 || day > daysInMonth) {
        return false;
    }

    const now = new Date();
    const today = [
        String(now.getFullYear()).padStart(4, "0"),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
    ].join("-");

    return value <= today;
}

export const initializeAuthValidation = (
    elements: AuthElements,
): AuthFormValidator => {
    const clearInvalidState = (event: Event): void => {
        if (!(event.target instanceof HTMLElement)) {
            return;
        }

        event.target.removeAttribute("aria-invalid");

        if (event.target instanceof HTMLInputElement && event.target.name === "gender") {
            elements.genderField.removeAttribute("aria-invalid");
        }
    };

    elements.authForm.addEventListener("input", clearInvalidState);
    elements.authForm.addEventListener("change", clearInvalidState);

    return (mode) => {
        elements.authForm.querySelectorAll<HTMLElement>('[aria-invalid="true"]').forEach((element) => {
            element.removeAttribute("aria-invalid");
        });

        const errors: string[] = [];
        let firstInvalidElement: HTMLElement | null = null;

        const addError = (element: HTMLElement, message: string): void => {
            element.setAttribute("aria-invalid", "true");
            errors.push(message);
            firstInvalidElement ??= element;
        };

        if (mode === "login") {
            if (!elements.phoneInput.value.trim()) {
                addError(elements.phoneInput, "Vui lòng nhập email.");
            } else if (!elements.phoneInput.validity.valid) {
                addError(elements.phoneInput, "Vui lòng nhập email hợp lệ.");
            }

            if (!elements.passwordInput.value) {
                addError(elements.passwordInput, "Vui lòng nhập mật khẩu.");
            }

            return { errors, firstInvalidElement };
        }

        if (!elements.fullNameInput.value.trim()) {
            addError(elements.fullNameInput, "Vui lòng nhập họ và tên.");
        }

        const phoneNumber = elements.phoneInput.value.trim();
        if (!phoneNumber) {
            addError(elements.phoneInput, "Vui lòng nhập số điện thoại.");
        } else if (!/^0\d{9}$/.test(phoneNumber)) {
            addError(
                elements.phoneInput,
                "Số điện thoại không đúng định dạng (cần 10 chữ số).",
            );
        }

        if (!elements.emailInput.value.trim()) {
            addError(elements.emailInput, "Vui lòng nhập email.");
        } else if (elements.emailInput.validity.typeMismatch) {
            addError(elements.emailInput, "Email không đúng định dạng.");
        }

        if (!elements.passwordInput.value) {
            addError(elements.passwordInput, "Vui lòng nhập mật khẩu.");
        } else if (elements.passwordInput.value.length < 8) {
            addError(elements.passwordInput, "Mật khẩu phải có ít nhất 8 ký tự.");
        }

        if (!elements.confirmPasswordInput.value) {
            addError(elements.confirmPasswordInput, "Vui lòng xác nhận mật khẩu.");
        } else if (elements.confirmPasswordInput.value !== elements.passwordInput.value) {
            addError(
                elements.confirmPasswordInput,
                "Mật khẩu xác nhận chưa khớp với mật khẩu đã nhập.",
            );
        }

        if (!elements.calendar.birthDateValue.value) {
            addError(elements.calendar.birthDateInput, "Vui lòng chọn ngày sinh.");
        } else if (!isValidDateOfBirth(elements.calendar.birthDateValue.value)) {
            addError(
                elements.calendar.birthDateInput,
                "Ngày sinh không hợp lệ hoặc ở tương lai.",
            );
        }

        const selectedGender = elements.genderInputs.find((input) => input.checked)?.value;
        if (!selectedGender || !isGender(selectedGender)) {
            elements.genderField.setAttribute("aria-invalid", "true");
            errors.push("Vui lòng chọn giới tính hợp lệ.");
            firstInvalidElement ??= elements.genderInputs[0] ?? elements.genderField;
        }

        if (!elements.termsAgreementInput.checked) {
            addError(
                elements.termsAgreementInput,
                "Vui lòng đồng ý với Điều khoản sử dụng.",
            );
        }

        return { errors, firstInvalidElement };
    };
};
