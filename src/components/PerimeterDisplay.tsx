import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import NotFound from "@/pages/NotFound";
import { PerimeterScoreRow } from "@/components/PerimeterScoreGrid";
import { useCourtViewData } from "@/hooks/useCourtViewData";
import { getCourtAccent, getCourtNumber, isCourtId, type CourtId } from "@/lib/courts";
import { getSetHistory } from "@/lib/scoreboard";
import { resolveDisplayBackground, resolveShowOverallScore } from "@/lib/streamSettings";
import { cn } from "@/lib/utils";

function PerimeterDisplayContent({ courtId }: { courtId: CourtId }) {
    const [searchParams] = useSearchParams();
    const { score, matchInfo, teamAName, teamBName, isReady } = useCourtViewData(courtId);
    const showOverallScore = resolveShowOverallScore(searchParams.get("showOverallScore"));
    const background = resolveDisplayBackground(searchParams.get("background"), "white");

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
        document.body.classList.add("perimeter-display");
        if (background === "transparent") {
            document.body.classList.add("perimeter-display--transparent");
        }
        return () => {
            document.body.classList.remove("perimeter-display", "perimeter-display--transparent");
        };
    }, [background]);

    if (!isReady || !matchInfo) {
        return null;
    }

    const accent = getCourtAccent(courtId);
    const totalSets = getSetHistory(score);
    const setScoresA = totalSets.map((s) => s.teamA);
    const setScoresB = totalSets.map((s) => s.teamB);

    return (
        <div
            className={cn(
                "perimeter-root",
                background === "transparent" && "perimeter-root--transparent"
            )}
        >
            <div
                className={cn(
                    "perimeter-panel",
                    background === "transparent" && "perimeter-panel--transparent"
                )}
            >
                <div className="perimeter-rail" />

                <div className="perimeter-body">
                    <div
                        className={cn(
                            "perimeter-court-label",
                            accent === "blue" ? "perimeter-court-label--blue" : "perimeter-court-label--red"
                        )}
                    >
                        <span className="perimeter-court-label-text">Kurt</span>
                        <span className="perimeter-court-label-number">{getCourtNumber(courtId)}</span>
                    </div>

                    <div className="perimeter-scoreboard">
                        <div
                            className="perimeter-grid"
                            style={{
                                gridTemplateColumns: `minmax(0, 1fr) repeat(${totalSets.length}, var(--perimeter-score-col-width)) 3rem`,
                            }}
                        >
                            <PerimeterScoreRow
                                name={teamAName}
                                scores={setScoresA}
                                isServing={score.server === "home"}
                                prevScores={prevScores.teamA}
                                accent={accent}
                            />
                            <PerimeterScoreRow
                                name={teamBName}
                                scores={setScoresB}
                                isServing={score.server === "away"}
                                prevScores={prevScores.teamB}
                                accent={accent}
                            />
                        </div>
                    </div>

                    {showOverallScore && (
                        <div className="perimeter-match-score">
                            <span className="perimeter-match-score-label">Utkání</span>
                            <span className="perimeter-match-score-value">
                                {matchInfo.overallScoreA}:{matchInfo.overallScoreB}
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function PerimeterDisplay() {
    const { courtId } = useParams();

    if (!isCourtId(courtId)) {
        return <NotFound />;
    }

    return <PerimeterDisplayContent courtId={courtId} />;
}
