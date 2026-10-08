import { describe, expect, it } from "vitest";
import { COURT_IDS } from "@/constants";
import {
    isCourtVisibleOnDashboard,
    parseDashboardVisibleCourts,
} from "./dashboardCourts";

describe("isCourtVisibleOnDashboard", () => {
    it("shows courts by default when visibility is unset", () => {
        expect(isCourtVisibleOnDashboard(undefined, COURT_IDS.COURT_1)).toBe(true);
        expect(isCourtVisibleOnDashboard({}, COURT_IDS.COURT_3)).toBe(true);
    });

    it("respects explicit false and true", () => {
        const visibility = {
            [COURT_IDS.COURT_1]: false,
            [COURT_IDS.COURT_2]: true,
        };
        expect(isCourtVisibleOnDashboard(visibility, COURT_IDS.COURT_1)).toBe(false);
        expect(isCourtVisibleOnDashboard(visibility, COURT_IDS.COURT_2)).toBe(true);
        expect(isCourtVisibleOnDashboard(visibility, COURT_IDS.COURT_3)).toBe(true);
    });
});

describe("parseDashboardVisibleCourts", () => {
    it("parses known court ids only", () => {
        expect(
            parseDashboardVisibleCourts({
                court1: false,
                court2: true,
                other: true,
            })
        ).toEqual({
            court1: false,
            court2: true,
        });
    });

    it("returns undefined for invalid input", () => {
        expect(parseDashboardVisibleCourts(null)).toBeUndefined();
        expect(parseDashboardVisibleCourts("x")).toBeUndefined();
    });
});
