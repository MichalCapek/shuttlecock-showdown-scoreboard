import type { CbasGame, CourtSide, CourtTrackerState, GameMode, OverrideNames, PlayerSlot } from "@/types";

/**
 * Horizontal court view (umpire sideline). Each half has top/bottom service courts.
 * Left-side player faces the net (right): right service = bottom, left service = top.
 * Right-side player faces the net (left): right service = top, left service = bottom.
 * Even score → right service court; odd → left service court.
 */

export function teamOnLeft(team: "A" | "B", teamASide: CourtSide): boolean {
    return (
        (team === "A" && teamASide === "left") ||
        (team === "B" && teamASide === "right")
    );
}

export function sideForSlot(slot: PlayerSlot): CourtSide {
    return slot.startsWith("left") ? "left" : "right";
}

export function teamForSide(side: CourtSide, teamASide: CourtSide): "A" | "B" {
    return side === teamASide ? "A" : "B";
}

export function teamForSlot(slot: PlayerSlot, teamASide: CourtSide): "A" | "B" {
    return teamForSide(sideForSlot(slot), teamASide);
}

export function partnerSlot(slot: PlayerSlot): PlayerSlot {
    const map: Record<PlayerSlot, PlayerSlot> = {
        leftTop: "leftBottom",
        leftBottom: "leftTop",
        rightTop: "rightBottom",
        rightBottom: "rightTop",
    };
    return map[slot];
}

export function getRightServiceSlot(team: "A" | "B", teamASide: CourtSide): PlayerSlot {
    return teamOnLeft(team, teamASide) ? "leftBottom" : "rightTop";
}

export function getLeftServiceSlot(team: "A" | "B", teamASide: CourtSide): PlayerSlot {
    return teamOnLeft(team, teamASide) ? "leftTop" : "rightBottom";
}

/** Service court for a team based on their score parity. */
export function getServiceSlotForScore(
    team: "A" | "B",
    teamASide: CourtSide,
    teamScore: number
): PlayerSlot {
    return teamScore % 2 === 0
        ? getRightServiceSlot(team, teamASide)
        : getLeftServiceSlot(team, teamASide);
}

export function getSinglesPositions(
    serverTeam: "A" | "B",
    teamASide: CourtSide,
    scoreA: number,
    scoreB: number
): { serverSlot: PlayerSlot; receiverSlot: PlayerSlot } {
    const serverScore = serverTeam === "A" ? scoreA : scoreB;
    const serverOnLeft =
        (serverTeam === "A" && teamASide === "left") ||
        (serverTeam === "B" && teamASide === "right");
    const servesRightCourt = serverScore % 2 === 0;

    if (serverOnLeft) {
        const serverSlot: PlayerSlot = servesRightCourt ? "leftBottom" : "leftTop";
        const receiverSlot: PlayerSlot = servesRightCourt ? "rightTop" : "rightBottom";
        return { serverSlot, receiverSlot };
    }

    const serverSlot: PlayerSlot = servesRightCourt ? "rightTop" : "rightBottom";
    const receiverSlot: PlayerSlot = servesRightCourt ? "leftBottom" : "leftTop";
    return { serverSlot, receiverSlot };
}

export function slotsForTeamSide(team: "A" | "B", teamASide: CourtSide): PlayerSlot[] {
    const onLeft = teamOnLeft(team, teamASide);
    return onLeft ? ["leftTop", "leftBottom"] : ["rightTop", "rightBottom"];
}

export function firstSlotForTeam(
    team: "A" | "B",
    teamASide: CourtSide,
    gameMode: GameMode,
    scoreA = 0,
    scoreB = 0
): PlayerSlot {
    if (gameMode === "singles") {
        return getSinglesPositions(team, teamASide, scoreA, scoreB).serverSlot;
    }
    const teamScore = team === "A" ? scoreA : scoreB;
    return getServiceSlotForScore(team, teamASide, teamScore);
}

type PlayerNames = Pick<
    import("@/types").CourtTrackerState,
    "leftTop" | "leftBottom" | "rightTop" | "rightBottom"
>;

/** Diagonal remap when teams switch ends: left-bottom ↔ right-top, left-top ↔ right-bottom. */
export function swapSidesSlot(slot: PlayerSlot): PlayerSlot {
    const map: Record<PlayerSlot, PlayerSlot> = {
        leftTop: "rightBottom",
        leftBottom: "rightTop",
        rightTop: "leftBottom",
        rightBottom: "leftTop",
    };
    return map[slot];
}

export function swapSidesPlayerNames(names: PlayerNames): PlayerNames {
    return {
        leftTop: names.rightBottom,
        leftBottom: names.rightTop,
        rightTop: names.leftBottom,
        rightBottom: names.leftTop,
    };
}

/** Swap partner names on one side of the court. */
export function swapPartnerNamesOnSide(
    names: PlayerNames,
    side: CourtSide
): PlayerNames {
    if (side === "left") {
        return {
            ...names,
            leftTop: names.leftBottom,
            leftBottom: names.leftTop,
        };
    }
    return {
        ...names,
        rightTop: names.rightBottom,
        rightBottom: names.rightTop,
    };
}

export function courtSideForTeam(team: "A" | "B", teamASide: CourtSide): CourtSide {
    return teamOnLeft(team, teamASide) ? "left" : "right";
}

/**
 * BWF doubles service rotation after a point is scored.
 * - Serving side wins: partners swap courts on their side.
 * - Server court is always derived from the new score parity (even = right, odd = left).
 */
export function advanceDoublesServe(
    teamASide: CourtSide,
    names: PlayerNames,
    scoringTeam: "A" | "B",
    servingTeamBefore: "A" | "B",
    scoreA: number,
    scoreB: number
): { serverSlot: PlayerSlot } & PlayerNames {
    const scoringScore = scoringTeam === "A" ? scoreA : scoreB;
    let updatedNames = names;

    if (scoringTeam === servingTeamBefore) {
        const servingSide = courtSideForTeam(servingTeamBefore, teamASide);
        updatedNames = swapPartnerNamesOnSide(names, servingSide);
    }

    return {
        ...updatedNames,
        serverSlot: getServiceSlotForScore(scoringTeam, teamASide, scoringScore),
    };
}

type TrackerPlayerNames = Pick<
    CourtTrackerState,
    "leftTop" | "leftBottom" | "rightTop" | "rightBottom" | "teamASide"
>;

export function resolveCourtPlayerName(
    slot: PlayerSlot,
    tracker: TrackerPlayerNames,
    getTeamName: (team: "A" | "B") => string
): string {
    const stored = tracker[slot].trim();
    if (stored) return stored;

    const team = teamForSide(sideForSlot(slot), tracker.teamASide);
    return getTeamName(team);
}

export function resolveCourtSinglesNameForSide(
    side: CourtSide,
    tracker: TrackerPlayerNames,
    getTeamName: (team: "A" | "B") => string
): string {
    const slot: PlayerSlot = side === "left" ? "leftTop" : "rightTop";
    return resolveCourtPlayerName(slot, tracker, getTeamName);
}

export function parseDoublesPlayerNames(value: string | undefined): [string, string] | null {
    if (!value?.trim()) return null;

    const parts = value.split(",").map((part) => part.trim());
    if (parts.length !== 2 || !parts[0] || !parts[1]) return null;

    return [parts[0], parts[1]];
}

export function getTeamDoublesSlots(
    team: "A" | "B",
    teamASide: CourtSide
): [PlayerSlot, PlayerSlot] {
    return teamOnLeft(team, teamASide)
        ? ["leftTop", "leftBottom"]
        : ["rightTop", "rightBottom"];
}

export function buildTrackerUpdatesFromOverrideNames(
    overrides: Pick<OverrideNames, "teamANameOverride" | "teamBNameOverride">,
    tracker: Pick<
        CourtTrackerState,
        "teamASide" | "leftTop" | "leftBottom" | "rightTop" | "rightBottom" | "gameMode"
    >
): Partial<CourtTrackerState> | null {
    const teamAPlayers = parseDoublesPlayerNames(overrides.teamANameOverride);
    const teamBPlayers = parseDoublesPlayerNames(overrides.teamBNameOverride);

    if (!teamAPlayers && !teamBPlayers) return null;

    const updates: Partial<CourtTrackerState> = { gameMode: "doubles" };

    if (teamAPlayers) {
        const [topSlot, bottomSlot] = getTeamDoublesSlots("A", tracker.teamASide);
        updates[topSlot] = teamAPlayers[0];
        updates[bottomSlot] = teamAPlayers[1];
    }

    if (teamBPlayers) {
        const [topSlot, bottomSlot] = getTeamDoublesSlots("B", tracker.teamASide);
        updates[topSlot] = teamBPlayers[0];
        updates[bottomSlot] = teamBPlayers[1];
    }

    return updates;
}

export function buildTrackerUpdatesFromCbasGame(
    game: CbasGame,
    tracker: Pick<CourtTrackerState, "teamASide">,
    servingTeam: "A" | "B" = "A",
    scoreA = 0,
    scoreB = 0
): Partial<CourtTrackerState> {
    const [teamATop, teamABottom] = getTeamDoublesSlots("A", tracker.teamASide);
    const [teamBTop, teamBBottom] = getTeamDoublesSlots("B", tracker.teamASide);

    const serverSlot = firstSlotForTeam(
        servingTeam,
        tracker.teamASide,
        game.gameMode,
        scoreA,
        scoreB
    );

    if (game.gameMode === "singles") {
        return {
            gameMode: "singles",
            [teamATop]: game.homePlayers[0] ?? game.homeDisplayName ?? "",
            [teamABottom]: "",
            [teamBTop]: game.awayPlayers[0] ?? game.awayDisplayName ?? "",
            [teamBBottom]: "",
            serverSlot,
        };
    }

    return {
        gameMode: "doubles",
        [teamATop]: game.homePlayers[0] ?? "",
        [teamABottom]: game.homePlayers[1] ?? "",
        [teamBTop]: game.awayPlayers[0] ?? "",
        [teamBBottom]: game.awayPlayers[1] ?? "",
        serverSlot,
    };
}

export const SLOT_POSITIONS: Record<PlayerSlot, string> = {
    leftTop: "left-[10%] top-[20%]",
    leftBottom: "left-[10%] bottom-[20%]",
    rightTop: "right-[10%] top-[20%]",
    rightBottom: "right-[10%] bottom-[20%]",
};

export const SLOT_PLACEHOLDERS: Record<PlayerSlot, string> = {
    leftTop: "Vlevo – nahoře",
    leftBottom: "Vlevo – dole",
    rightTop: "Vpravo – nahoře",
    rightBottom: "Vpravo – dole",
};

export function migrateLegacySlot(slot: string): PlayerSlot {
    const map: Record<string, PlayerSlot> = {
        topLeft: "leftTop",
        topRight: "leftBottom",
        bottomLeft: "rightTop",
        bottomRight: "rightBottom",
        leftFar: "leftTop",
        leftNear: "leftBottom",
        rightNear: "rightTop",
        rightFar: "rightBottom",
        leftTop: "leftTop",
        leftBottom: "leftBottom",
        rightTop: "rightTop",
        rightBottom: "rightBottom",
    };
    return map[slot] ?? "leftBottom";
}

export function migrateLegacySide(side: string): CourtSide {
    if (side === "top") return "left";
    if (side === "bottom") return "right";
    return side === "right" ? "right" : "left";
}

export function migrateLegacyNames(parsed: Record<string, unknown>): PlayerNames {
    if ("leftTop" in parsed) {
        return {
            leftTop: (parsed.leftTop as string) ?? "",
            leftBottom: (parsed.leftBottom as string) ?? "",
            rightTop: (parsed.rightTop as string) ?? "",
            rightBottom: (parsed.rightBottom as string) ?? "",
        };
    }
    if ("leftFar" in parsed) {
        return {
            leftTop: (parsed.leftFar as string) ?? "",
            leftBottom: (parsed.leftNear as string) ?? "",
            rightTop: (parsed.rightNear as string) ?? "",
            rightBottom: (parsed.rightFar as string) ?? "",
        };
    }
    return {
        leftTop: (parsed.topLeft as string) ?? "",
        leftBottom: (parsed.topRight as string) ?? "",
        rightTop: (parsed.bottomLeft as string) ?? "",
        rightBottom: (parsed.bottomRight as string) ?? "",
    };
}
