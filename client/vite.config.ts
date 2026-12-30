import { defineConfig, type Plugin } from "vite";
import { resolve } from "node:path";

// Chạy trên trình duyệt, được chèn vào <head> của mọi file HTML.
// Vì được nhúng dạng chuỗi nên không dùng import hay biến bên ngoài hàm.
function guard(publicPages: string[], privatePages: string[]) {
    const check = () => {
        const parts = (location.pathname + "/" + location.hash)
            .replace(/\.html/g, "")
            .split(/[\/#?]/);
        // Cookie cờ do BE set, không chứa token
        const loggedIn = /(?:^|;\s*)logged_in=1(?:;|$)/.test(document.cookie);
        console.log(loggedIn);
        if (loggedIn && parts.some((p) => publicPages.includes(p))) {
            location.replace("/doctor.html");
        } else if (!loggedIn && parts.some((p) => privatePages.includes(p))) {
            location.replace("/auth.html");
        }
    };

    check();
    addEventListener("pageshow", (e) => e.persisted && check()); // bấm Back
    addEventListener("hashchange", check);
    addEventListener("popstate", check);
}

function authGuard(): Plugin {
    // Chưa đăng nhập mới được vào
    const publicPages = ["auth", "login", "register", "forgot-password"];
    // Đã đăng nhập mới được vào
    const privatePages = ["me", "doctor", "appointments", "medical-records", "prescriptions"];

    return {
        name: "auth-guard",
        transformIndexHtml: () => [
            {
                tag: "script",
                children: `(${guard.toString()})(${JSON.stringify(publicPages)}, ${JSON.stringify(privatePages)})`,
                injectTo: "head-prepend",
            },
        ],
    };
}

export default defineConfig({
    plugins: [authGuard()],

    root: resolve(import.meta.dirname, "src"), /** cấu hình folder gốc */
    // outDir: "../dist/pages",
    publicDir: "public",

    server: {
        port: 5173,

        /**
         * @description Ở front khi mn muốn gọi api từ server chỉ cần gọi
         *  const response = await fetch("/api/v1/health");
            const data = await response.json(); // Xử lý bất đồng bộ nhé
            console.log(data); // in data ra xem thử ở đây
         */
        proxy: {
            "/api": {
                target: "http://localhost:3000/",
                changeOrigin: true,
            },
        },
    },

    build: {
        emptyOutDir: true,
        rollupOptions: {
            input: {
                index: resolve(import.meta.dirname, "src/index.html"),
                auth: resolve(import.meta.dirname, "src/auth.html"),
                // Khi tạo trang mới thì thêm vào đây, ví dụ:
                doctor: resolve(import.meta.dirname, "src/doctor.html"),
                schedule: resolve(import.meta.dirname, "src/schedule.html"),
                confirmation: resolve(import.meta.dirname, "src/confirmation.html"),
            },
        },
    },
});