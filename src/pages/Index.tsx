import { useScoreboardData } from "@/hooks/useScoreboardData";
import { buildCourtData, resolveTeamName } from "@/lib/scoreboard";
import CourtDisplay from "@/components/CourtDisplay";
import OverallMatch from "@/components/OverallMatch";
import OverallScore from "@/components/OverallScore";
import SponsorArea from "@/components/SponsorArea";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ScoreboardShell } from "@/components/ScoreboardShell";

const Index = () => {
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
            footer={<SponsorArea />}
        />
    );
};

export default Index;
