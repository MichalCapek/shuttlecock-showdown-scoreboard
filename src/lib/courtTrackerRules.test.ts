import { describe, expect, it } from "vitest";
import {
    buildTrackerUpdatesFromCbasGame,
    buildTrackerUpdatesFromOverrideNames,
    getServiceSlotForScore,
    parseDoublesPlayerNames,
    partnerSlot,
    resolveCourtPlayerName,
    resolveCourtSinglesNameForSide,
    sideForSlot,
    swapSidesPlayerNames,
    swapSidesSlot,
    teamForSlot,
    teamOnLeft,
} from "./courtTrackerRules";

describe("sideForSlot", () => {
    it("maps slots to court sides", () => {
        expect(sideForSlot("leftTop")).toBe("left");
        expect(sideForSlot("rightBottom")).toBe("right");
    });
});

describe("teamForSlot", () => {
    it("resolves team from slot when A is on the left", () => {
        expect(teamForSlot("leftBottom", "left")).toBe("A");
        expect(teamForSlot("rightTop", "left")).toBe("B");
    });
});

describe("teamOnLeft", () => {
    it("returns true when team is on the left side", () => {
        expect(teamOnLeft("A", "left")).toBe(true);
        expect(teamOnLeft("B", "right")).toBe(true);
        expect(teamOnLeft("B", "left")).toBe(false);
    });
});

describe("partnerSlot", () => {
    it("swaps top and bottom on the same side", () => {
        expect(partnerSlot("leftTop")).toBe("leftBottom");
        expect(partnerSlot("rightBottom")).toBe("rightTop");
    });
});

describe("swapSidesSlot", () => {
    it("maps positions diagonally across the net", () => {
        expect(swapSidesSlot("leftBottom")).toBe("rightTop");
        expect(swapSidesSlot("rightTop")).toBe("leftBottom");
        expect(swapSidesSlot("leftTop")).toBe("rightBottom");
        expect(swapSidesSlot("rightBottom")).toBe("leftTop");
    });
});

describe("swapSidesPlayerNames", () => {
    it("moves each player diagonally when teams switch ends", () => {
        expect(
            swapSidesPlayerNames({
                leftTop: "Alice",
                leftBottom: "Bob",
                rightTop: "Carol",
                rightBottom: "Dave",
            })
        ).toEqual({
            leftTop: "Dave",
            leftBottom: "Carol",
            rightTop: "Bob",
            rightBottom: "Alice",
        });
    });
});

describe("getServiceSlotForScore", () => {
    it("uses right service court on even scores", () => {
        expect(getServiceSlotForScore("A", "left", 0)).toBe("leftBottom");
        expect(getServiceSlotForScore("A", "left", 2)).toBe("leftBottom");
    });

    it("uses left service court on odd scores", () => {
        expect(getServiceSlotForScore("A", "left", 1)).toBe("leftTop");
        expect(getServiceSlotForScore("A", "left", 3)).toBe("leftTop");
    });
});

describe("resolveCourtPlayerName", () => {
    const tracker = {
        leftTop: "",
        leftBottom: "",
        rightTop: "",
        rightBottom: "",
        teamASide: "left" as const,
    };

    const getTeamName = (team: "A" | "B") => (team === "A" ? "Home FC" : "Away FC");

    it("returns stored player name when set", () => {
        expect(
            resolveCourtPlayerName("leftTop", { ...tracker, leftTop: "Jan Novák" }, getTeamName)
        ).toBe("Jan Novák");
    });

    it("falls back to team name for the slot side when empty", () => {
        expect(resolveCourtPlayerName("leftBottom", tracker, getTeamName)).toBe("Home FC");
        expect(resolveCourtPlayerName("rightTop", tracker, getTeamName)).toBe("Away FC");
    });

    it("uses team on the correct side after swapping sides", () => {
        const swapped = { ...tracker, teamASide: "right" as const };
        expect(resolveCourtPlayerName("leftTop", swapped, getTeamName)).toBe("Away FC");
        expect(resolveCourtPlayerName("rightTop", swapped, getTeamName)).toBe("Home FC");
    });
});

describe("resolveCourtSinglesNameForSide", () => {
    const tracker = {
        leftTop: "",
        leftBottom: "",
        rightTop: "Eva Malá",
        rightBottom: "",
        teamASide: "left" as const,
    };

    const getTeamName = (team: "A" | "B") => (team === "A" ? "Home FC" : "Away FC");

    it("returns stored singles name when set", () => {
        expect(resolveCourtSinglesNameForSide("right", tracker, getTeamName)).toBe("Eva Malá");
    });

    it("falls back to team name when singles slot is empty", () => {
        expect(resolveCourtSinglesNameForSide("left", tracker, getTeamName)).toBe("Home FC");
    });
});

describe("parseDoublesPlayerNames", () => {
    it("parses two comma-separated names", () => {
        expect(parseDoublesPlayerNames("Jan Novák, Petr Svoboda")).toEqual([
            "Jan Novák",
            "Petr Svoboda",
        ]);
        expect(parseDoublesPlayerNames("Jan,Petr")).toEqual(["Jan", "Petr"]);
    });

    it("returns null for single names or invalid input", () => {
        expect(parseDoublesPlayerNames("Jan Novák")).toBeNull();
        expect(parseDoublesPlayerNames("Jan, Petr, Eva")).toBeNull();
        expect(parseDoublesPlayerNames("")).toBeNull();
        expect(parseDoublesPlayerNames("Jan, ")).toBeNull();
    });
});

describe("buildTrackerUpdatesFromOverrideNames", () => {
    const baseTracker = {
        teamASide: "left" as const,
        leftTop: "",
        leftBottom: "",
        rightTop: "",
        rightBottom: "",
        gameMode: "singles" as const,
    };

    it("switches to doubles and assigns both teams when overrides contain pairs", () => {
        expect(
            buildTrackerUpdatesFromOverrideNames(
                {
                    teamANameOverride: "Alice, Bob",
                    teamBNameOverride: "Carol, Dave",
                },
                baseTracker
            )
        ).toEqual({
            gameMode: "doubles",
            leftTop: "Alice",
            leftBottom: "Bob",
            rightTop: "Carol",
            rightBottom: "Dave",
        });
    });

    it("assigns team slots based on which side team A is on", () => {
        expect(
            buildTrackerUpdatesFromOverrideNames(
                {
                    teamANameOverride: "Alice, Bob",
                    teamBNameOverride: "",
                },
                { ...baseTracker, teamASide: "right" }
            )
        ).toEqual({
            gameMode: "doubles",
            rightTop: "Alice",
            rightBottom: "Bob",
        });
    });

    it("returns null when no override contains a doubles pair", () => {
        expect(
            buildTrackerUpdatesFromOverrideNames(
                { teamANameOverride: "Solo", teamBNameOverride: "Other" },
                baseTracker
            )
        ).toBeNull();
    });
});

describe("buildTrackerUpdatesFromCbasGame", () => {
    it("configures singles mode and clears partner slots", () => {
        expect(
            buildTrackerUpdatesFromCbasGame(
                {
                    id: "g1",
                    gameNumber: 1,
                    discipline: "1. dvouhra mužů",
                    gameMode: "singles",
                    homePlayers: ["Shahbazi Mehran"],
                    awayPlayers: ["Bruun Jepe"],
                    homeDisplayName: "Shahbazi Mehran",
                    awayDisplayName: "Bruun Jepe",
                },
                { teamASide: "left" },
                "A",
                0,
                0
            )
        ).toEqual({
            gameMode: "singles",
            leftTop: "Shahbazi Mehran",
            leftBottom: "",
            rightTop: "Bruun Jepe",
            rightBottom: "",
            serverSlot: "leftBottom",
        });
    });

    it("configures doubles mode and respects swapped team sides", () => {
        expect(
            buildTrackerUpdatesFromCbasGame(
                {
                    id: "g4",
                    gameNumber: 4,
                    discipline: "1. čtyřhra mužů",
                    gameMode: "doubles",
                    homePlayers: ["Horváth Csanad", "Kis-Kasza Miklós"],
                    awayPlayers: ["Soby Hansen Jeppe", "Nebel Robert"],
                    homeDisplayName: "Horváth Csanad, Kis-Kasza Miklós",
                    awayDisplayName: "Soby Hansen Jeppe, Nebel Robert",
                },
                { teamASide: "right" },
                "A",
                0,
                0
            )
        ).toEqual({
            gameMode: "doubles",
            rightTop: "Horváth Csanad",
            rightBottom: "Kis-Kasza Miklós",
            leftTop: "Soby Hansen Jeppe",
            leftBottom: "Nebel Robert",
            serverSlot: "rightTop",
        });
    });
});
