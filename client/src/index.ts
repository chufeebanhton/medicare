// @ts-ignore: CSS modules are handled by the Vite build.
import "./styles/main.css";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
    app.textContent = "Medicare Application";
}