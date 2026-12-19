import type { CourtId } from "@/lib/courts";
import { COURT_ID_LIST } from "@/lib/courts";

export type DashboardVisibleCourts = Partial<Record<CourtId, boolean>>;
export type DashboardUseOverrideNames = Partial<Record<CourtId, boolean>>;

function parseDashboardCourtFlags(
    raw: unknown
): Partial<Record<CourtId, boolean>> | undefined {
    if (!raw || typeof raw !== "object") return undefined;

    const result: Partial<Record<CourtId, boolean>> = {};
    for (const courtId of COURT_ID_LIST) {
        const value = (raw as Record<string, unknown>)[courtId];
        if (typeof value === "boolean") {
            result[courtId] = value;
        }
    }
    return Object.keys(result).length > 0 ? result : undefined;
}

export function isCourtVisibleOnDashboard(
    visibility: DashboardVisibleCourts | undefined,
    courtId: CourtId
): boolean {
    if (!visibility || visibility[courtId] === undefined) {
        return true;
    }
    return visibility[courtId] === true;
}

export function parseDashboardVisibleCourts(
    raw: unknown
): DashboardVisibleCourts | undefined {
    return parseDashboardCourtFlags(raw);
}

export function shouldUseOverrideNamesOnDashboard(
    setting: DashboardUseOverrideNames | undefined,
    courtId: CourtId
): boolean {
    if (!setting || setting[courtId] === undefined) {
        return true;
    }
    return setting[courtId] === true;
}

export function parseDashboardUseOverrideNames(
    raw: unknown
): DashboardUseOverrideNames | undefined {
    return parseDashboardCourtFlags(raw);
}
