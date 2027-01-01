// Quay lại trang schedule; trang đó tự khôi phục ngày, slot và nội dung form từ localStorage.
export const bindConfirmBackButton = (): void => {
    const backButton = document.getElementById("confirm_back");
    if (!backButton) throw new Error("Missing confirmation element: #confirm_back");

    backButton.addEventListener("click", () => {
        window.location.href = "schedule.html";
    });
};
