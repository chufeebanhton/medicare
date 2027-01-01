import { afterEach, describe, expect, it, vi } from "vitest";
import { getScheduleSlots } from "./scheduleService";

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("getScheduleSlots", () => {
    it("fetches slots using only the scheduleId and returns the API data", async () => {
        const apiResponse = {
            status: "success",
            message: "OK",
            data: {
                scheduleId: 103,
                workingDate: "2027-01-04",
                slots: [
                    { timeSlotId: 1, startTime: "08:00", endTime: "08:30", isAvailable: true },
                ],
            },
            meta: { timestamp: "2027-01-01T00:00:00.000Z" },
        };
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify(apiResponse), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }),
        );
        vi.stubGlobal("fetch", fetchMock);

        const response = await getScheduleSlots(103);

        expect(fetchMock).toHaveBeenCalledWith(
            "/api/v1/schedule/slots?scheduleId=103",
            { headers: { Accept: "application/json" } },
        );
        expect(response.data).toEqual(apiResponse.data);
    });

    it("surfaces API errors with the HTTP status and message", async () => {
        const fetchMock = vi.fn().mockResolvedValue(
            new Response(JSON.stringify({ message: "Không tìm thấy lịch." }), {
                status: 404,
                headers: { "Content-Type": "application/json" },
            }),
        );
        vi.stubGlobal("fetch", fetchMock);

        await expect(getScheduleSlots(103)).rejects.toMatchObject({
            status: 404,
            message: "Không tìm thấy lịch.",
        });
    });
});
