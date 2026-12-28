import type { AuthElements } from "./authElements";
import type { AuthMode } from "./authMode";
import type { AuthFormValidator } from "./authValidation";
import { login } from "./authAPI";

export const initializeAuthForm = async (
    elements: AuthElements,
    getMode: () => AuthMode,
    validateForm: AuthFormValidator,
): Promise<void> => {
    elements.authForm.addEventListener("submit", async (event) => {
        event.preventDefault();
           
        if (!validateForm()) {
            return;
        }

        if(getMode() === "login") {
            try {
                await login(elements.phoneInput.value, elements.passwordInput.value);
                window.location.href = "/doctor";
            } catch (error) {
                alert(error)
            }
        } else {
            alert("M dang register");
        }
    });
};
