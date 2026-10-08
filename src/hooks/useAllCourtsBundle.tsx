import { COURT_IDS } from "@/constants";
import { COURT_ID_LIST, getCourtNumber, type CourtId } from "@/lib/courts";
import { useCourtScore } from "@/hooks/useCourtScore";
import { useOverrideNames } from "@/hooks/useOverrideNames";

function useCourtBundle(courtId: CourtId) {
    const score = useCourtScore(courtId);
    const overrides = useOverrideNames(courtId);

    return {
        courtId,
        courtNumber: getCourtNumber(courtId),
        score,
        overrides,
    };
}

export type CourtBundle = ReturnType<typeof useCourtBundle>;

export function useAllCourtsBundle() {
    const court1 = useCourtBundle(COURT_IDS.COURT_1);
    const court2 = useCourtBundle(COURT_IDS.COURT_2);
    const court3 = useCourtBundle(COURT_IDS.COURT_3);
    const court4 = useCourtBundle(COURT_IDS.COURT_4);
    const court5 = useCourtBundle(COURT_IDS.COURT_5);

    const courts: CourtBundle[] = [court1, court2, court3, court4, court5];

    const byId = Object.fromEntries(courts.map((court) => [court.courtId, court])) as Record<
        CourtId,
        CourtBundle
    >;

    const isLoading = courts.some((court) => court.score.loading || court.overrides.loading);

    const error =
        courts.map((court) => court.score.error ?? court.overrides.error).find(Boolean) ?? null;

    return { courts, byId, isLoading, error };
}

export { COURT_ID_LIST };
