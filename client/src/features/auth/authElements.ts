export interface AuthElements {
    authForm: HTMLFormElement;
    identifierInput: HTMLInputElement;
    passwordInput: HTMLInputElement;
    submitLabel: HTMLSpanElement;
    message: HTMLParagraphElement;
    submitButton: HTMLButtonElement;
}

const requireElement = <T extends Element>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error(`Missing required login element: ${selector}`);
    }

    return element;
};

export const getAuthElements = (): AuthElements => ({
    authForm: requireElement<HTMLFormElement>("#auth-form"),
    identifierInput: requireElement<HTMLInputElement>("#login-identifier-input"),
    passwordInput: requireElement<HTMLInputElement>("#login-password-input"),
    submitLabel: requireElement<HTMLSpanElement>("#submit-label"),
    message: requireElement<HTMLParagraphElement>("#form-message"),
    submitButton: requireElement<HTMLButtonElement>("#login-submit-btn"),
});
