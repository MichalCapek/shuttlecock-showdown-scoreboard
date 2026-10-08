import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { useCourtViewData } from "@/hooks/useCourtViewData";
import { isCourtId, type CourtId, getCourtAccent } from "@/lib/courts";
import { getSetHistory } from "@/lib/scoreboard";
import { resolveDisplayBackground, resolveShowOverallScore } from "@/lib/streamSettings";
import { StreamScoreRow } from "@/components/StreamScoreGrid";

function StreamOverlayContent({ courtId }: { courtId: CourtId }) {
    const [searchParams] = useSearchParams();
    const { score, matchInfo, teamAName, teamBName, isReady } = useCourtViewData(courtId);
    const showOverallScore = resolveShowOverallScore(searchParams.get("showOverallScore"));
    const background = resolveDisplayBackground(searchParams.get("background"), "transparent");

    const [prevScores, setPrevScores] = useState<{ teamA: number[]; teamB: number[] }>({
        teamA: [],
        teamB: [],
    });

    useEffect(() => {
        const setHistory = getSetHistory(score);
        setPrevScores({
            teamA: setHistory.map((s) => s.teamA),
            teamB: setHistory.map((s) => s.teamB),
        });
    }, [score.pastSets, score.teamA, score.teamB]);

    useEffect(() => {
        document.body.classList.add("stream-overlay");
        if (background === "white") {
            document.body.classList.add("stream-overlay--white");
        }
        return () => {
            document.body.classList.remove("stream-overlay", "stream-overlay--white");
        };
    }, [background]);

    if (!isReady || !matchInfo) {
        return null;
    }

    const accent = getCourtAccent(courtId);
    const totalSets = getSetHistory(score);
    const maxTeamNameLength = Math.max(teamAName.length, teamBName.length);
    const nameColumnWidth = Math.max(160, maxTeamNameLength * 9);
    const setScoresA = totalSets.map((s) => s.teamA);
    const setScoresB = totalSets.map((s) => s.teamB);

    return (
        <div className="fixed left-4 top-4 z-50 w-fit text-white">
            <div className="stream-overlay-panel relative z-10 w-fit overflow-hidden rounded-xl">
                <div className="stream-overlay-rail" />

                <div className="px-4 py-3">
                    <div
                        className="grid items-center gap-y-2.5"
                        style={{
                            gridTemplateColumns: `minmax(${nameColumnWidth}px, auto) repeat(${totalSets.length}, minmax(2.25rem, auto)) 1.25rem`,
                            columnGap: "0.65rem",
                        }}
                    >
                        <StreamScoreRow
                            name={teamAName}
                            scores={setScoresA}
                            isServing={score.server === "home"}
                            prevScores={prevScores.teamA}
                            nameColumnWidth={nameColumnWidth}
                            accent={accent}
                        />
                        <StreamScoreRow
                            name={teamBName}
                            scores={setScoresB}
                            isServing={score.server === "away"}
                            prevScores={prevScores.teamB}
                            nameColumnWidth={nameColumnWidth}
                            accent={accent}
                        />
                    </div>
                </div>
            </div>

            {showOverallScore && (
                <div className="stream-overlay-footer-tab">
                    Skóre utkání:{" "}
                    <span className="stream-overlay-score">
                        {matchInfo.overallScoreA}:{matchInfo.overallScoreB}
                    </span>
                </div>
            )}
        </div>
    );
}

export default function StreamOverlay() {
    const { courtId } = useParams();

    if (!isCourtId(courtId)) {
        return <NotFound />;
    }

    return <StreamOverlayContent courtId={courtId} />;
}
