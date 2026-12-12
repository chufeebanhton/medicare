import type { AuthElements } from "./authElements";
import type { CalendarController } from "./components/calendar";

export type AuthMode = "register" | "login";

export const initializeAuthMode = (
    elements: AuthElements,
    calendar: CalendarController,
    initialMode: AuthMode = "register",
): (() => AuthMode) => {
    let mode: AuthMode = initialMode;
    let requestedMode: AuthMode = mode;
    let isTransitioning = false;

    const applyMode = (nextMode: AuthMode): void => {
        mode = nextMode;
        const isLogin = mode === "login";

        elements.pageTitle.textContent = isLogin ? "Đăng nhập" : "Đăng ký tài khoản";
        elements.submitLabel.textContent = isLogin ? "Đăng nhập" : "Đăng ký tài khoản";
        elements.phoneLabelText.textContent = isLogin ? "Email" : "Số điện thoại";
        elements.phoneInput.type = isLogin ? "email" : "tel";
        elements.phoneInput.name = isLogin ? "email" : "phoneNumber";
        elements.phoneInput.autocomplete = isLogin ? "email" : "tel";
        elements.phoneInput.inputMode = isLogin ? "email" : "numeric";
        if (isLogin) {
            elements.phoneInput.removeAttribute("pattern");
        } else {
            elements.phoneInput.pattern = "0[0-9]{9}";
        }
        elements.phoneInput.title = isLogin ? "" : "Nhập 10 chữ số, bắt đầu bằng 0.";
        elements.phoneInput.placeholder = isLogin ? "ten@gmail.com" : "0901234567";
        elements.passwordInput.autocomplete = isLogin ? "current-password" : "new-password";
        elements.passwordInput.minLength = isLogin ? 0 : 8;
        elements.authForm.classList.toggle("auth-card--login", isLogin);
        elements.modeTabs.classList.toggle("mode-tabs--login", isLogin);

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
        elements.message.classList.remove("form-message--success");
    };

    const setMode = (nextMode: AuthMode): void => {
        requestedMode = nextMode;
        if (isTransitioning || nextMode === mode) {
            return;
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            applyMode(nextMode);
            return;
        }

        const form = elements.authForm;
        isTransitioning = true;

        const handleTransitionEnd = (event: TransitionEvent): void => {
            if (event.target !== form || event.propertyName !== "opacity") {
                return;
            }

            form.removeEventListener("transitionend", handleTransitionEnd);
            applyMode(requestedMode);

            requestAnimationFrame(() => {
                form.classList.remove("auth-card--switching");
                isTransitioning = false;

                if (requestedMode !== mode) {
                    setMode(requestedMode);
                }
            });
        };

        form.addEventListener("transitionend", handleTransitionEnd);
        form.classList.add("auth-card--switching");
    };

    elements.registerTab.addEventListener("click", () => setMode("register"));
    elements.loginTab.addEventListener("click", () => setMode("login"));
    elements.patientLoginButton.addEventListener("click", () => {
        setMode("login");
        elements.phoneInput.focus();
    });

    applyMode(initialMode);
    return () => mode;
};
