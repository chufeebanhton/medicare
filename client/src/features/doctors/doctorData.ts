export interface Doctor {
    id: string;
    name: string;
    specialty: string;
    qualification: string;
    experienceYears: number;
    nextAvailable: string;
    availabilityOrder: number;
    fee: number;
    durationMinutes: number;
    initials: string;
}

export const DOCTORS: Doctor[] = [
    {
        id: "DOC-01",
        name: "BS. Nguyễn Minh Anh",
        specialty: "Khám tổng quát",
        qualification: "Thạc sĩ",
        experienceYears: 12,
        nextAvailable: "Hôm nay, 08:00",
        availabilityOrder: 1,
        fee: 250000,
        durationMinutes: 30,
        initials: "MA",
    },
    {
        id: "DOC-02",
        name: "BS. Trần Thanh Tâm",
        specialty: "Tim mạch",
        qualification: "Bác sĩ chuyên khoa II",
        experienceYears: 15,
        nextAvailable: "Hôm nay, 10:30",
        availabilityOrder: 2,
        fee: 300000,
        durationMinutes: 30,
        initials: "TT",
    },
    {
        id: "DOC-03",
        name: "BS. Lê Thu Hà",
        specialty: "Da liễu",
        qualification: "Thạc sĩ",
        experienceYears: 8,
        nextAvailable: "Ngày mai, 09:00",
        availabilityOrder: 3,
        fee: 220000,
        durationMinutes: 30,
        initials: "TH",
    },
    {
        id: "DOC-04",
        name: "BS. Phạm Quốc Bảo",
        specialty: "Nhi khoa",
        qualification: "Bác sĩ chuyên khoa I",
        experienceYears: 10,
        nextAvailable: "Ngày mai, 14:00",
        availabilityOrder: 4,
        fee: 250000,
        durationMinutes: 30,
        initials: "QB",
    },
];

export const SELECTED_DOCTOR_STORAGE_KEY = "medicare.selectedDoctorId";
