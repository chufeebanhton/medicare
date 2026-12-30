import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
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
                doctor: resolve(import.meta.dirname, "src/doctor.html"),
                schedule: resolve(import.meta.dirname, "src/schedule.html"),
            },
        },
    },
});