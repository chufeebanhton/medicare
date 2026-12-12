import { ACCESS_TOKEN_STORAGE_KEY } from "../auth/authApi";
import { initializeDoctorSelection } from "./doctorSelection";

let isRedirecting = false;

const redirectToLoginIfUnauthenticated = (): boolean => {
    if (window.sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)) {
        return false;
    }

    if (!isRedirecting) {
        isRedirecting = true;
        window.location.replace("/auth.html?mode=login");
    }

    return true;
};

window.addEventListener("pageshow", redirectToLoginIfUnauthenticated);

if (!redirectToLoginIfUnauthenticated()) {
    initializeDoctorSelection();
}
