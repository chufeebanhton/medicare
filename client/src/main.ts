// @ts-ignore CSS is loaded by the bundler and has no TypeScript module declarations.
import "./styles/variables.css";
// @ts-ignore CSS is loaded by the bundler and has no TypeScript module declarations.
import "./styles/base.css";
// @ts-ignore CSS is loaded by the bundler and has no TypeScript module declarations.
import "./styles/home.css";
// @ts-ignore: CSS modules are handled by the Vite build.
import "./styles/main.css";

const app = document.querySelector<HTMLDivElement>("#app");

if (app) {
  app.textContent = "Medicare Application";
}
