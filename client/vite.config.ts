import { defineConfig } from "vite";

export default defineConfig({
    server: {
        proxy: {
            "/api": {
                target: "http://localhost:3000",
                changeOrigin: true,
            },
        },
    },
    build: {
        rollupOptions: {
            input: {
                main: "index.html",
                auth: "auth.html",
                doctor: "doctor.html",
                schedule: "schedule.html",
                profileInfo: "profile-info.html",
                profileHistory: "profile-history.html",
                profileLabResults: "profile-lab-results.html",
                profilePrescription: "profile-prescription.html",
                profileTreatment: "profile-treatment.html",
                profileUpcoming: "profile-upcoming.html"
            },
        },
    },
});
