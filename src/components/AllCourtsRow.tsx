import type { CourtData } from "@/types";
import { StreamScoreRow } from "@/components/StreamScoreGrid";
import { cn } from "@/lib/utils";

interface AllCourtsRowProps {
    courtNumber: number;
    data: CourtData;
}

function getSetHistoryFromCourtData(data: CourtData) {
    return [
        ...(data.pastSets ?? []),
        { teamA: data.homeTeam.score, teamB: data.awayTeam.score },
    ];
}

export function AllCourtsRow({ courtNumber, data }: AllCourtsRowProps) {
    const accent = courtNumber % 2 === 1 ? "blue" : "red";
    const setHistory = getSetHistoryFromCourtData(data);
    const teamAName = data.homeTeam.shortName;
    const teamBName = data.awayTeam.shortName;
    const maxTeamNameLength = Math.max(teamAName.length, teamBName.length);
    const nameColumnWidth = Math.max(180, maxTeamNameLength * 12);
    const setScoresA = setHistory.map((set) => set.teamA);
    const setScoresB = setHistory.map((set) => set.teamB);

    return (
        <section className="all-courts-card">
            <div className="stream-overlay-panel all-courts-panel relative flex h-full min-h-0 flex-col overflow-hidden rounded-xl">
                <div className="stream-overlay-rail" />

                <div className="all-courts-body flex min-h-0 flex-1 items-center gap-3 px-4 py-2.5">
                    <div
                        className={cn(
                            "all-courts-label shrink-0",
                            accent === "blue" ? "all-courts-label--blue" : "all-courts-label--red"
                        )}
                    >
                        Kurt {courtNumber}
                    </div>

                    <div
                        className="grid min-w-0 flex-1 items-center gap-y-2.5"
                        style={{
                            gridTemplateColumns: `minmax(${nameColumnWidth}px, auto) repeat(${setHistory.length}, minmax(3rem, auto)) 2rem`,
                            columnGap: "0.85rem",
                        }}
                    >
                        <StreamScoreRow
                            name={teamAName}
                            scores={setScoresA}
                            isServing={data.server === "home"}
                            nameColumnWidth={nameColumnWidth}
                            accent={accent}
                        />
                        <StreamScoreRow
                            name={teamBName}
                            scores={setScoresB}
                            isServing={data.server === "away"}
                            nameColumnWidth={nameColumnWidth}
                            accent={accent}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
