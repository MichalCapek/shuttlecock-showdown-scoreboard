import { parseDashboardVisibleCourts } from "@/lib/dashboardCourts";
import { parseSponsors } from "@/lib/sponsors";
import type { CbasGame, CourtScore, MatchInfoWithOverallScore } from "@/types";

function parseCbasGamesDoc(value: unknown): CbasGame[] | undefined {
    if (!Array.isArray(value)) return undefined;
    const games: CbasGame[] = [];
    for (const item of value) {
        if (!item || typeof item !== "object") continue;
        const g = item as Record<string, unknown>;
        const homePlayers = Array.isArray(g.homePlayers)
            ? g.homePlayers.filter((p): p is string => typeof p === "string")
            : [];
        const awayPlayers = Array.isArray(g.awayPlayers)
            ? g.awayPlayers.filter((p): p is string => typeof p === "string")
            : [];
        games.push({
            id: typeof g.id === "string" ? g.id : String(g.gameNumber ?? games.length + 1),
            gameNumber: typeof g.gameNumber === "number" ? g.gameNumber : games.length + 1,
            discipline: typeof g.discipline === "string" ? g.discipline : "",
            gameMode: g.gameMode === "singles" ? "singles" : "doubles",
            homePlayers,
            awayPlayers,
            homeDisplayName:
                typeof g.homeDisplayName === "string" ? g.homeDisplayName : homePlayers.join(", "),
            awayDisplayName:
                typeof g.awayDisplayName === "string" ? g.awayDisplayName : awayPlayers.join(", "),
        });
    }
    return games;
}

export function parseMatchDoc(data: Record<string, unknown>): MatchInfoWithOverallScore {
    const dashboardVisibleCourts = parseDashboardVisibleCourts(data.dashboardVisibleCourts);
    const cbasGames = parseCbasGamesDoc(data.cbasGames);
    const sponsors = parseSponsors(data.sponsors);

    return {
        teamAName: (data.teamAName as string) ?? "Tým A",
        teamBName: (data.teamBName as string) ?? "Tým B",
        title: (data.title as string) ?? "Zápas",
        round: (data.round as string) ?? "",
        overallScoreA: (data.overallScoreA as number) ?? 0,
        overallScoreB: (data.overallScoreB as number) ?? 0,
        awayLogo: (data.awayLogo as string) ?? "",
        sponsors,
        ...(dashboardVisibleCourts ? { dashboardVisibleCourts } : {}),
        ...(typeof data.cbasMatchUrl === "string" ? { cbasMatchUrl: data.cbasMatchUrl } : {}),
        ...(cbasGames ? { cbasGames } : {}),
    };
}

export function parseCourtDoc(data: Record<string, unknown>): CourtScore {
    return {
        teamA: (data.teamA as number) ?? 0,
        teamB: (data.teamB as number) ?? 0,
        setsA: (data.setsA as number) ?? 0,
        setsB: (data.setsB as number) ?? 0,
        currentSet: (data.currentSet as number) ?? 1,
        server: (data.server as CourtScore["server"]) ?? "home",
        pastSets: (data.pastSets as CourtScore["pastSets"]) ?? [],
    };
}
