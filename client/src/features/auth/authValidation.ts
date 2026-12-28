export type AuthFormValidator = () => boolean;

export const initializeAuthValidation = (
    form: HTMLFormElement,
    passwordInput: HTMLInputElement,
    confirmPasswordInput: HTMLInputElement,
): AuthFormValidator => {
    const validateConfirmPassword = (): void => {
        confirmPasswordInput.setCustomValidity(
            confirmPasswordInput.value && confirmPasswordInput.value !== passwordInput.value
                ? "Mật khẩu xác nhận chưa khớp."
                : "",
        );
    };

    passwordInput.addEventListener("input", validateConfirmPassword);
    confirmPasswordInput.addEventListener("input", validateConfirmPassword);

    return () => {
        validateConfirmPassword();
        return form.reportValidity();
    };
};
