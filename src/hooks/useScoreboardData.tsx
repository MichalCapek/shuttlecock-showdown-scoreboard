import { useMatchInfo } from "@/hooks/useMatchInfo";
import { useAllCourtsBundle } from "@/hooks/useAllCourtsBundle";
import { isCourtVisibleOnDashboard } from "@/lib/dashboardCourts";

export function useScoreboardData() {
    const { courts, isLoading: courtsLoading, error: courtsError } = useAllCourtsBundle();
    const { matchInfo, loading: matchLoading, error: matchError } = useMatchInfo();

    const isReady =
        !matchLoading &&
        !courtsLoading &&
        matchInfo !== null &&
        Boolean(matchInfo.teamAName) &&
        Boolean(matchInfo.teamBName);

    const dashboardCourts = isReady
        ? courts.filter((court) =>
              isCourtVisibleOnDashboard(matchInfo.dashboardVisibleCourts, court.courtId)
          )
        : courts;

    return {
        courts: dashboardCourts,
        matchInfo,
        isLoading: !isReady,
        error: matchError ?? courtsError,
    };
}
