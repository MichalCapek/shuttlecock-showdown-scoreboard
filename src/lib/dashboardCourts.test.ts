import { describe, expect, it } from "vitest";
import { COURT_IDS } from "@/constants";
import {
    isCourtVisibleOnDashboard,
    parseDashboardUseOverrideNames,
    parseDashboardVisibleCourts,
    shouldUseOverrideNamesOnDashboard,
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

describe("shouldUseOverrideNamesOnDashboard", () => {
    it("uses override names by default when unset", () => {
        expect(shouldUseOverrideNamesOnDashboard(undefined, COURT_IDS.COURT_1)).toBe(true);
        expect(shouldUseOverrideNamesOnDashboard({}, COURT_IDS.COURT_2)).toBe(true);
    });

    it("respects explicit false and true", () => {
        const setting = {
            [COURT_IDS.COURT_1]: false,
            [COURT_IDS.COURT_2]: true,
        };
        expect(shouldUseOverrideNamesOnDashboard(setting, COURT_IDS.COURT_1)).toBe(false);
        expect(shouldUseOverrideNamesOnDashboard(setting, COURT_IDS.COURT_2)).toBe(true);
        expect(shouldUseOverrideNamesOnDashboard(setting, COURT_IDS.COURT_3)).toBe(true);
    });
});

describe("parseDashboardUseOverrideNames", () => {
    it("parses known court ids only", () => {
        expect(
            parseDashboardUseOverrideNames({
                court1: false,
                court2: true,
                unknown: false,
            })
        ).toEqual({
            court1: false,
            court2: true,
        });
    });

    it("returns undefined for invalid input", () => {
        expect(parseDashboardUseOverrideNames(null)).toBeUndefined();
        expect(parseDashboardUseOverrideNames(123)).toBeUndefined();
    });
});
