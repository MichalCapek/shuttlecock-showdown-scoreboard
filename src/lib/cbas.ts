import type { CbasGame, GameMode } from "@/types";

const CBAS_API_BASE = "https://is.czechbadminton.cz/api/public-zone/tournaments";
const UUID_REGEX = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export interface CbasApiPerson {
    firstName?: string | null;
    lastName?: string | null;
    fullName?: string | null;
}

export interface CbasApiRosterEntry {
    person?: CbasApiPerson | null;
}

export interface CbasApiGame {
    id?: string;
    gameNumber?: number;
    sportDisciplineName?: string | null;
    homeRosters?: CbasApiRosterEntry[] | null;
    awayRosters?: CbasApiRosterEntry[] | null;
}

export interface CbasApiMatch {
    id?: string;
    tournamentName?: string | null;
    roundName?: string | null;
    homeTeamName?: string | null;
    awayTeamName?: string | null;
}

export interface CbasMatchLoadResult {
    matchId: string;
    matchUrl: string;
    tournamentName: string;
    roundName: string;
    homeTeamName: string;
    awayTeamName: string;
    games: CbasGame[];
}

export function extractCbasMatchId(input: string): string | null {
    const trimmed = input.trim();
    if (!trimmed) return null;

    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
        return trimmed.toLowerCase();
    }

    try {
        const parsed = new URL(trimmed);
        if (!parsed.hostname.toLowerCase().endsWith("czechbadminton.cz")) {
            return null;
        }
        const match = parsed.pathname.match(/\/match\/([0-9a-f-]{36})/i);
        if (match && UUID_REGEX.test(match[1])) {
            return match[1].toLowerCase();
        }
    } catch {
        // Not a valid URL
    }

    return null;
}

function formatPersonName(person?: CbasApiPerson | null): string {
    if (!person) return "";
    const full = person.fullName?.trim();
    if (full) return full.replace(/\s+/g, " ");
    return [person.lastName?.trim(), person.firstName?.trim()].filter(Boolean).join(" ");
}

function extractPlayers(rosters?: CbasApiRosterEntry[] | null): string[] {
    if (!Array.isArray(rosters)) return [];
    return rosters.map((entry) => formatPersonName(entry?.person)).filter(Boolean);
}

export function inferCbasGameMode(
    discipline: string,
    homePlayers: string[],
    awayPlayers: string[]
): GameMode {
    if (homePlayers.length >= 2 || awayPlayers.length >= 2) {
        return "doubles";
    }
    if (/čtyřhra|ctyrhra|doubles/i.test(discipline)) {
        return "doubles";
    }
    return "singles";
}

export function parseCbasGames(rawGames: CbasApiGame[]): CbasGame[] {
    return [...rawGames]
        .sort((a, b) => (a.gameNumber ?? 999) - (b.gameNumber ?? 999))
        .map((game, index) => {
            const gameNumber = typeof game.gameNumber === "number" ? game.gameNumber : index + 1;
            const discipline = game.sportDisciplineName?.trim() || `Zápas ${gameNumber}`;
            const homePlayers = extractPlayers(game.homeRosters);
            const awayPlayers = extractPlayers(game.awayRosters);
            const gameMode = inferCbasGameMode(discipline, homePlayers, awayPlayers);

            return {
                id: game.id || `game-${gameNumber}`,
                gameNumber,
                discipline,
                gameMode,
                homePlayers,
                awayPlayers,
                homeDisplayName: homePlayers.join(", "),
                awayDisplayName: awayPlayers.join(", "),
            };
        });
}

function normalizePlayerCell(cell: string): string[] {
    return cell
        .split(",")
        .map((part) => part.trim().replace(/\s+/g, " "))
        .filter(Boolean);
}

/**
 * Parses a match table copied from https://www.czechbadminton.cz/match/<id>
 * (supports tab-separated browser copy-paste and pipe-separated tables).
 */
export function parseCbasPastedTable(rawText: string): CbasGame[] {
    const lines = rawText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

    const games: CbasGame[] = [];

    for (const line of lines) {
        let cols: string[];
        if (line.includes("\t")) {
            cols = line.split("\t").map((c) => c.trim());
        } else if (line.includes("|")) {
            cols = line
                .replace(/^\|/, "")
                .replace(/\|$/, "")
                .split("|")
                .map((c) => c.trim());
        } else {
            continue;
        }

        if (cols.length < 4) continue;
        const gameNumber = Number.parseInt(cols[0], 10);
        if (!Number.isFinite(gameNumber) || gameNumber <= 0) continue;

        const discipline = cols[1] || `Zápas ${gameNumber}`;
        const homePlayers = normalizePlayerCell(cols[2]);
        const awayPlayers = normalizePlayerCell(cols[3]);
        const gameMode = inferCbasGameMode(discipline, homePlayers, awayPlayers);

        games.push({
            id: `pasted-${gameNumber}`,
            gameNumber,
            discipline,
            gameMode,
            homePlayers,
            awayPlayers,
            homeDisplayName: homePlayers.join(", "),
            awayDisplayName: awayPlayers.join(", "),
        });
    }

    return games.sort((a, b) => a.gameNumber - b.gameNumber);
}

function buildCandidateUrls(apiPath: string): string[] {
    const directUrl = `${CBAS_API_BASE}${apiPath}`;
    const customProxy = (import.meta.env?.VITE_CBAS_PROXY_URL as string | undefined)?.trim();
    const candidates: string[] = [];

    if (customProxy) {
        candidates.push(`${customProxy.replace(/\/$/, "")}${apiPath}`);
    }

    // Same-origin proxy: handled by Vite dev server locally and Firebase Cloud Function (cbasProxy) in production
    candidates.push(`/api/cbas${apiPath}`);
    // Direct fallback (in case ČBaS enables CORS in the future)
    candidates.push(directUrl);

    return candidates;
}

async function fetchJsonWithFallback<T>(apiPath: string): Promise<T> {
    const candidates = buildCandidateUrls(apiPath);
    let lastError: unknown = null;

    for (const url of candidates) {
        try {
            const res = await fetch(url, {
                headers: { Accept: "application/json" },
            });
            if (!res.ok) {
                lastError = new Error(`HTTP ${res.status}`);
                continue;
            }
            const contentType = res.headers.get("content-type") || "";
            if (!contentType.includes("application/json")) {
                // Static hosting SPA rewrites return text/html if the Cloud Function isn't deployed yet
                const text = await res.text();
                try {
                    return JSON.parse(text) as T;
                } catch {
                    lastError = new Error("Odpověď není validní JSON");
                    continue;
                }
            }
            return (await res.json()) as T;
        } catch (err) {
            lastError = err;
        }
    }

    throw new Error(
        lastError instanceof Error
            ? `Nepodařilo se načíst data z ČBaS (${lastError.message}). Můžete použít ruční vložení tabulky níže.`
            : "Nepodařilo se načíst data z ČBaS. Můžete použít ruční vložení tabulky níže."
    );
}

export async function fetchCbasMatch(urlOrId: string): Promise<CbasMatchLoadResult> {
    const matchId = extractCbasMatchId(urlOrId);
    if (!matchId) {
        throw new Error(
            "Neplatná URL utkání. Zadejte odkaz ve tvaru https://www.czechbadminton.cz/match/<ID>"
        );
    }

    const gamesPath = `/games/withrosters?fields%5BmatchId%5D%5Bo%5D=valuesEqual&fields%5BmatchId%5D%5Bv%5D%5B%5D=${encodeURIComponent(
        matchId
    )}&limit=100&offset=0`;

    const [matchData, gamesResponse] = await Promise.all([
        fetchJsonWithFallback<CbasApiMatch>(`/matches/${encodeURIComponent(matchId)}`),
        fetchJsonWithFallback<{ data?: CbasApiGame[] }>(gamesPath),
    ]);

    const games = parseCbasGames(Array.isArray(gamesResponse?.data) ? gamesResponse.data : []);

    return {
        matchId,
        matchUrl: `https://www.czechbadminton.cz/match/${matchId}`,
        tournamentName: matchData.tournamentName?.trim() || "",
        roundName: matchData.roundName?.trim() || "",
        homeTeamName: matchData.homeTeamName?.trim() || "",
        awayTeamName: matchData.awayTeamName?.trim() || "",
        games,
    };
}
