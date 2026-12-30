// File khởi động của trang đặt lịch
import { InitializeSchedule } from "./features/schedule";
import { getScheduleElements } from "./features/schedule/scheduleElement";

InitializeSchedule(getScheduleElements()); // Tìm phần tử rồi chạy