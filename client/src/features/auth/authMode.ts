import type { AuthElements } from "./authElements";
import type { CalendarController } from "./components/calendar";

export type AuthMode = "register" | "login";

export const initializeAuthMode = (
    elements: AuthElements,
    calendar: CalendarController,
): (() => AuthMode) => {
    let mode: AuthMode = "register";

    const setMode = (nextMode: AuthMode): void => {
        mode = nextMode;
        const isLogin = mode === "login";

        elements.pageTitle.textContent = isLogin ? "Đăng nhập" : "Đăng ký tài khoản";
        elements.submitLabel.textContent = isLogin ? "Đăng nhập" : "Đăng ký tài khoản";
        elements.phoneLabelText.textContent = isLogin ? "Số điện thoại hoặc Email" : "Số điện thoại";
        elements.phoneInput.type = isLogin ? "text" : "tel";
        elements.phoneInput.autocomplete = isLogin ? "username" : "tel";
        elements.phoneInput.placeholder = isLogin ? "Nhập số điện thoại hoặc email" : "0901 234 567";
        elements.passwordInput.autocomplete = isLogin ? "current-password" : "new-password";
        elements.passwordInput.minLength = isLogin ? 0 : 8;
        elements.authForm.classList.toggle("auth-card--login", isLogin);

        elements.registerOnlyFields.forEach((field) => {
            field.hidden = isLogin;
            field.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
                "input, select, textarea",
            ).forEach((control) => {
                control.disabled = isLogin;
            });
        });

        elements.registerRequiredInputs.forEach((input) => {
            input.required = !isLogin;
        });

        elements.registerTab.classList.toggle("mode-tab--active", !isLogin);
        elements.registerTab.setAttribute("aria-pressed", String(!isLogin));
        elements.loginTab.classList.toggle("mode-tab--active", isLogin);
        elements.loginTab.setAttribute("aria-pressed", String(isLogin));
        elements.patientLoginButton.hidden = isLogin;
        calendar.close();
        elements.message.textContent = "";
    };

    elements.registerTab.addEventListener("click", () => setMode("register"));
    elements.loginTab.addEventListener("click", () => setMode("login"));
    elements.patientLoginButton.addEventListener("click", () => {
        setMode("login");
        elements.phoneInput.focus();
    });

    setMode("register");
    return () => mode;
};
