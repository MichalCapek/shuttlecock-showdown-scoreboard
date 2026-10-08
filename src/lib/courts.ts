import { COURT_IDS } from "@/constants";

export type CourtId = (typeof COURT_IDS)[keyof typeof COURT_IDS];

export const COURT_ID_LIST: readonly CourtId[] = [
    COURT_IDS.COURT_1,
    COURT_IDS.COURT_2,
    COURT_IDS.COURT_3,
    COURT_IDS.COURT_4,
    COURT_IDS.COURT_5,
];

export function isCourtId(id: string | undefined): id is CourtId {
    return COURT_ID_LIST.includes(id as CourtId);
}

export function getCourtNumber(courtId: CourtId): number {
    return COURT_ID_LIST.indexOf(courtId) + 1;
}

export function getCourtLabel(courtId: CourtId): string {
    return `Kurt ${getCourtNumber(courtId)}`;
}

export function getCourtAccent(courtId: CourtId): "blue" | "red" {
    return getCourtNumber(courtId) % 2 === 1 ? "blue" : "red";
}
