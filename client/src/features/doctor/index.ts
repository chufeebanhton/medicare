import { getDoctors, DoctorApiError, type Doctor } from "./apis/doctorAPI";
import type { DoctorElements } from "./doctorElement";
import { getSpecialties, type Specialty } from "./apis/specialties";
import { renderSpecialtyChips } from "./components/specialties";

const PAGE_SIZE = 4;
let SELECTED_DOCTOR_KEY = "selected_doctor";

interface DoctorPageState {
    doctors: Doctor[];
    selectedDoctorId: number | null;
    page: number;
    total: number;
}

const formatMoney = (price: number): string => 
    new Intl.NumberFormat("vi-vn", { style: "currency", currency: "VND", maximumFractionDigits: 0}).format(price);


const setStatus = (elements: DoctorElements, message: string, isError = false): void => {
    elements.statusMessage.textContent = message;
    elements.statusMessage.hidden = message === "";
    elements.statusMessage.classList.toggle("doctor-status--error", isError);
}

const createText = (tag: string, className: string, text: string): HTMLElement => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
};

// Lấy 2 chữ cái viết tắt cho ô avatar, ví dụ "Trần Thị B" -> "TB"
const getInitials = (name: string): string =>
    name
        .split(" ") // Tách tên thành từng từ
        .slice(-2) // Lấy 2 từ cuối
        .map((word) => word.charAt(0)) // Lấy chữ cái đầu của mỗi từ
        .join(""); // Ghép lại

const createDoctorCard = (
    doctor: Doctor,
    selectedDoctorId: number | null,
    selectedDoctor: (doctor: Doctor) => void,
): HTMLElement => {
    const isSelected = selectedDoctorId === doctor.id; // Card này có đang được chọn không
    const card = document.createElement("article"); // Tạo thẻ <article> làm card
    card.setAttribute("id", doctor.id.toString());
    card.className = "doctor-card"; // Gắn class để CSS trang trí
    card.classList.toggle("doctor-card--selected", isSelected); // Đang chọn thì thêm viền đậm
    card.tabIndex = 0; // Cho phép dùng phím Tab để tới card
    card.setAttribute("role", "button"); // Báo cho trình đọc màn hình đây là nút bấm
    card.setAttribute("aria-pressed", String(isSelected)); // Báo trạng thái đã chọn hay chưa

    const avatar = createText("div", "doctor-card__avatar", getInitials(doctor.fullName)); // Ô chữ viết tắt
    avatar.setAttribute("aria-hidden", "true"); // Chỉ để trang trí, không cần đọc

    const date = doctor.nearestSlot.slice(0, 4);      // "2027"
    const time = doctor.nearestSlot.slice(11, 19);    // "08:00:00"

    const slotText = date // Còn giờ trống hay không
        ? `Lịch trống gần nhất: Hôm nay, ${time}` // Còn
        : "Hôm nay đã hết lịch"; // Hết
    // Mỗi dòng chữ gồm: [thẻ, class, nội dung]
    const lines: [string, string, string][] = [
        ["h3", "doctor-card__name", `BS. ${doctor.fullName}`], // Tên
        ["p", "doctor-card__meta", `${doctor.degree} · ${new Date().getFullYear() - doctor.practicingSince} năm kinh nghiệm`], // Học vị
        ["p", "doctor-card__specialty", doctor.specialty], // Chuyên khoa
        ["p", "doctor-card__slot", slotText], // Lịch trống
        ["p", "doctor-card__price", `${formatMoney(doctor.consultationFee)} / lượt khám`], // Giá
        ["p", "doctor-card__duration", "(30 phút)"], // Thời gian khám
    ];

    const info = document.createElement("div"); // Khung chứa chữ
    info.className = "doctor-card__info"; // Class cho khung chữ
    info.append(...lines.map(([tag, className, text]) => createText(tag, className, text))); // map: tạo 6 dòng, không lặp code

    const radio = createText("span", "doctor-card__radio", isSelected ? "✓" : ""); // Vòng tròn chọn
    radio.setAttribute("aria-hidden", "true"); // Chỉ để trang trí

    card.append(avatar, info, radio); // Đưa 3 phần vào card
    card.addEventListener("click", () => selectedDoctor(doctor)); // Bấm chuột để chọn
    card.addEventListener("keydown", (event: KeyboardEvent) => { // Hoặc chọn bằng bàn phím
        if (event.key === "Enter" || event.key === " ") { // Phím Enter hoặc phím cách
            event.preventDefault(); // Không cho trang bị cuộn
            selectedDoctor(doctor); // Chọn bác sĩ
        }
    });
    return card; // Trả card về để hiển thị
};

const updatePagination = (elements: DoctorElements, state: DoctorPageState): void => {
    const totalPages = Math.ceil(state.total / PAGE_SIZE);
    elements.pageLabel.textContent = `Trang ${state.page} / ${Math.max(totalPages, 1)}`;
    elements.previousButton.disabled = state.page <= 1;
    elements.nextPageButton.disabled = totalPages === 0 || state.page >= totalPages;
};

const updateUrl = (page: number): void => {
    const url = new URL (window.location.href);
    url.searchParams.set ("page", String(page));
    window.history.pushState({}, "", url);
};

const renderDoctors = (elements: DoctorElements, state: DoctorPageState): void => {
    elements.doctorGrid.replaceChildren();

    if (state.doctors.length === 0) {
        setStatus(elements, "Không tìm thấy bác sĩ nào ở trang này.");
        return;
    }

    setStatus(elements, ""); // Có dữ liệu thì ẩn thông báo
    // map: biến mỗi bác sĩ (dữ liệu) thành một card (HTML)
    const cards = state.doctors.map((doctor) =>
        createDoctorCard(doctor, state.selectedDoctorId, (selectedDoctor) => { // Chạy khi bấm vào card
            state.selectedDoctorId = selectedDoctor.id; // Nhớ id bác sĩ đã chọn
            window.localStorage.setItem(SELECTED_DOCTOR_KEY, JSON.stringify(selectedDoctor)); // Lưu lại cho bước sau
            renderDoctors(elements, state); // Vẽ lại để đổi viền card
            elements.selectedDoctorName.textContent = `BS. ${selectedDoctor.fullName}`; // Hiện tên ở thanh "Đã chọn"
            elements.selectedDoctorNote.textContent = selectedDoctor.specialty; // Hiện chuyên khoa
            elements.nextButton.disabled = false; // Mở nút "Tiếp tục"
        }),
    );
    elements.doctorGrid.append(...cards); // Đưa tất cả card vào lưới
};

const loadDoctors = async (elements: DoctorElements, state: DoctorPageState): Promise <void> => {
    elements.doctorGrid.replaceChildren();
    setStatus(elements, "Đang tải danh sách bác sĩ...");
    elements.retryButton.hidden = true;

    try {
        const response = await getDoctors(state.page, PAGE_SIZE);
        // lấy data owr ddauy
        state.doctors = response!.data;


        state.total = response?.meta!.total!;
        renderDoctors(elements, state);
        updatePagination(elements, state);
    } catch (error) {
        // Khi đổi sang API thật, nếu sessions hết hạn thì quay về trang đăng nhập
        if (error instanceof DoctorApiError && error.status === 401) {
            window.location.href = "auth.html";
            return;
        }

        setStatus(elements, "Không thể tải danh sách bác sĩ, vui lòng thử lại.", true);
        elements.retryButton.hidden = false;
    }
};

const getPageFromUrl = (): number => {
    const page = Number(new URLSearchParams(window.location.search).get("page"));
    return Number.isInteger(page) && page >= 1 ? page : 1;
};

export const initializeDoctor = (elements: DoctorElements): void => {
    const state: DoctorPageState = {
        doctors: [],
        selectedDoctorId: null,
        page: getPageFromUrl(),
        total: 0,
    };

    // Specialty chips sẽ được render lại khi loadDoctors xong, nhưng trước đó vẫn cần hiển thị nút "Tất cả" để người dùng biết có thể chọn tất cả bác sĩ.

    getSpecialties().then((specialties: Specialty[]) => {
        renderSpecialtyChips(elements.specialtyChipsContainer, specialties, ""); // Hiện nút "Tất cả" trước khi tải dữ liệu
        console.log("Danh sách chuyên khoa:", specialties);
    }).catch((error) => {
        console.error("Không thể tải danh sách chuyên khoa:", error);
        setStatus(elements, "Không thể tải danh sách chuyên khoa.", true);
    });


    elements.previousButton.addEventListener("click", () => {
        if (state.page <= 1) return;
        state.page -= 1;
        updateUrl(state.page);
        void loadDoctors(elements, state);
    });

    elements.nextPageButton.addEventListener("click", () => {
        if (state.page >= Math.ceil(state.total / PAGE_SIZE)) return;
        state.page += 1;
        updateUrl(state.page);
        void loadDoctors(elements, state);
    });

    elements.retryButton.addEventListener("click", () => void loadDoctors(elements, state));
    elements.backButton.addEventListener("click", () => { window.location.href = "auth.html" });
    elements.nextButton.addEventListener("click", () => { 
        if (state.selectedDoctorId !== null) {
            window.location.href = `schedule.html?doctorId=${state.selectedDoctorId}`;
        }
    });

    window.addEventListener("popstate", () => {
        state.page = getPageFromUrl();
        void loadDoctors(elements, state);
    });
    void loadDoctors(elements, state);
}