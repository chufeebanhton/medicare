import { initializeAuthForm } from "./authForm";
import { getAuthElements } from "./authElements";

export const initializeAuth = (): void => {
    const elements = getAuthElements();
    initializeAuthForm(elements);
};
