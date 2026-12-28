import { useScoreboardData } from "@/hooks/useScoreboardData";
import { buildCourtData, resolveTeamName } from "@/lib/scoreboard";
import CourtDisplay from "@/components/dashboard/v1/CourtDisplay";
import OverallMatch from "@/components/dashboard/v1/OverallMatch";
import OverallScore from "@/components/dashboard/v1/OverallScore";
import SponsorArea from "@/components/SponsorArea";
import { LoadingScreen } from "@/components/dashboard/v1/LoadingScreen";
import { ScoreboardShell } from "@/components/dashboard/v1/ScoreboardShell";

const DashboardV1 = () => {
    const { courts, matchInfo, isLoading } = useScoreboardData();

    if (isLoading || !matchInfo) {
        return <LoadingScreen variant="scoreboard" />;
    }

    const { title, round, awayLogo, overallScoreA, overallScoreB } = matchInfo;

    const courtDisplays = courts.map((court) => {
        const teamAName = resolveTeamName("A", matchInfo, court.overrides.overrideNames);
        const teamBName = resolveTeamName("B", matchInfo, court.overrides.overrideNames);
        const data = buildCourtData(
            court.score.score,
            teamAName,
            teamBName,
            court.courtNumber % 2 === 1 ? "home" : "away"
        );

        return <CourtDisplay key={court.courtId} courtNumber={court.courtNumber} data={data} />;
    });

    return (
        <ScoreboardShell
            header={
                <OverallMatch title={title ?? "Turnaj"} round={round ?? "Finále"} />
            }
            overallScore={
                <OverallScore
                    homeTeam={matchInfo.teamAName}
                    awayTeam={matchInfo.teamBName}
                    homeScore={overallScoreA}
                    awayScore={overallScoreB}
                    awayLogoFileName={awayLogo ?? ""}
                />
            }
            courts={courtDisplays}
            footer={<SponsorArea variant="dashboard" />}
        />
    );
};

export default DashboardV1;
