export type AuthFormValidator = () => boolean;

export const initializeAuthValidation = (
    form: HTMLFormElement,
    passwordInput: HTMLInputElement,
    confirmPasswordInput: HTMLInputElement,
): AuthFormValidator => {
    // Validate re-password
    const validateConfirmPassword = (): void => {
        confirmPasswordInput.setCustomValidity(
            confirmPasswordInput.value && confirmPasswordInput.value !== passwordInput.value
                ? "Mật khẩu xác nhận chưa khớp."
                : "",
        );
    };
    // Các hàm validate khác...

    passwordInput.addEventListener("input", validateConfirmPassword);
    confirmPasswordInput.addEventListener("input", validateConfirmPassword);

    return () => {
        validateConfirmPassword();
        return form.reportValidity();
    };
};
