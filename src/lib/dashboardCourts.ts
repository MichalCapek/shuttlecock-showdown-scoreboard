import type { CourtId } from "@/lib/courts";
import { COURT_ID_LIST } from "@/lib/courts";

export type DashboardVisibleCourts = Partial<Record<CourtId, boolean>>;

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
    if (!raw || typeof raw !== "object") return undefined;

    const result: DashboardVisibleCourts = {};
    for (const courtId of COURT_ID_LIST) {
        const value = (raw as Record<string, unknown>)[courtId];
        if (typeof value === "boolean") {
            result[courtId] = value;
        }
    }
    return Object.keys(result).length > 0 ? result : undefined;
}
