export interface Patient {
  id: string;
  fullName: string;
  phone: string;
  password: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  dob: string;
}

export const mockPatients: Patient[] = [
  {
    id: "pat-001",
    fullName: "Nguyễn Văn An",
    phone: "0901234567",
    password: "123456",
    gender: "MALE",
    dob: "2000-05-15"
  },
  {
     id: "pat-002",
    fullName: "Trần Ngọc Bích",
    phone: "0906999345",
    password: "123457",
    gender: "FEMALE",
    dob: "2000-01-25"
  }
];