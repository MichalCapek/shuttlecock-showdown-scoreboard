import { AllCourtsRow } from "@/components/AllCourtsRow";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useScoreboardData } from "@/hooks/useScoreboardData";
import { buildCourtData, resolveTeamName } from "@/lib/scoreboard";

const AllCourts = () => {
    const { courts, matchInfo, isLoading } = useScoreboardData();

    if (isLoading || !matchInfo) {
        return <LoadingScreen variant="scoreboard" />;
    }

    return (
        <div className="scoreboard-arena all-courts flex h-dvh w-full flex-col gap-2 overflow-hidden p-2 text-white sm:gap-2.5 sm:p-3">
            {courts.map((court) => {
                const teamAName = resolveTeamName("A", matchInfo, court.overrides.overrideNames);
                const teamBName = resolveTeamName("B", matchInfo, court.overrides.overrideNames);
                const data = buildCourtData(
                    court.score.score,
                    teamAName,
                    teamBName,
                    court.courtNumber % 2 === 1 ? "home" : "away"
                );

                return (
                    <AllCourtsRow
                        key={court.courtId}
                        courtNumber={court.courtNumber}
                        data={data}
                    />
                );
            })}
        </div>
    );
};

export default AllCourts;
