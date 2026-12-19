import { describe, expect, it } from "vitest";
import {
    extractCbasMatchId,
    inferCbasGameMode,
    parseCbasGames,
    parseCbasPastedTable,
} from "./cbas";

describe("extractCbasMatchId", () => {
    it("extracts match ID from full czechbadminton.cz URL", () => {
        expect(
            extractCbasMatchId(
                "https://www.czechbadminton.cz/match/2b9d329a-11d1-4de4-a8c0-848a0547e256"
            )
        ).toBe("2b9d329a-11d1-4de4-a8c0-848a0547e256");
    });

    it("handles URLs without www, with trailing slash or query params", () => {
        expect(
            extractCbasMatchId(
                "https://czechbadminton.cz/match/2b9d329a-11d1-4de4-a8c0-848a0547e256/?tab=games"
            )
        ).toBe("2b9d329a-11d1-4de4-a8c0-848a0547e256");
    });

    it("accepts bare UUID", () => {
        expect(extractCbasMatchId("2B9D329A-11D1-4DE4-A8C0-848A0547E256")).toBe(
            "2b9d329a-11d1-4de4-a8c0-848a0547e256"
        );
    });

    it("returns null for invalid URLs or domains", () => {
        expect(extractCbasMatchId("")).toBeNull();
        expect(extractCbasMatchId("https://example.com/match/2b9d329a-11d1-4de4-a8c0-848a0547e256")).toBeNull();
        expect(extractCbasMatchId("https://www.czechbadminton.cz/match/not-a-uuid")).toBeNull();
    });
});

describe("inferCbasGameMode", () => {
    it("returns doubles when either side has 2 players", () => {
        expect(inferCbasGameMode("1. čtyřhra mužů", ["A", "B"], ["C", "D"])).toBe("doubles");
    });

    it("returns doubles based on discipline name even when roster is empty", () => {
        expect(inferCbasGameMode("smíšená čtyřhra", [], [])).toBe("doubles");
    });

    it("returns singles for singles disciplines with 1 player per side", () => {
        expect(inferCbasGameMode("1. dvouhra mužů", ["Shahbazi Mehran"], ["Bruun Jepe"])).toBe(
            "singles"
        );
    });
});

describe("parseCbasGames", () => {
    it("sorts games by gameNumber, trims names, and distinguishes singles vs doubles", () => {
        const parsed = parseCbasGames([
            {
                id: "g4",
                gameNumber: 4,
                sportDisciplineName: "1. čtyřhra mužů",
                homeRosters: [
                    { person: { fullName: "Horváth Csanad" } },
                    { person: { fullName: "Kis-Kasza Miklós" } },
                ],
                awayRosters: [
                    { person: { fullName: "Soby Hansen Jeppe" } },
                    { person: { fullName: "Nebel Robert" } },
                ],
            },
            {
                id: "g1",
                gameNumber: 1,
                sportDisciplineName: "1. dvouhra mužů",
                homeRosters: [{ person: { fullName: "Shahbazi Mehran " } }],
                awayRosters: [{ person: { fullName: " Bruun Jepe" } }],
            },
        ]);

        expect(parsed).toEqual([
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
        ]);
    });
});

describe("parseCbasPastedTable", () => {
    it("parses tab-separated table copied from czechbadminton.cz", () => {
        const pasted = [
            "Zápas č.\tDisciplína\tDomácí tým\tHostující tým\tVýsledek\tStav setů\tStav zápasu",
            "1\t1. dvouhra mužů\tShahbazi Mehran\tBruun Jepe\t3:0\t11:6, 11:6, 11:9\tSchváleno",
            "7\tsmíšená čtyřhra\tSlosiariková Sofia , Salutt David\tVitman Andjela, Lundsgaard Calvin\t0:3\t6:11, 5:11, 3:11\tSchváleno",
        ].join("\n");

        expect(parseCbasPastedTable(pasted)).toEqual([
            {
                id: "pasted-1",
                gameNumber: 1,
                discipline: "1. dvouhra mužů",
                gameMode: "singles",
                homePlayers: ["Shahbazi Mehran"],
                awayPlayers: ["Bruun Jepe"],
                homeDisplayName: "Shahbazi Mehran",
                awayDisplayName: "Bruun Jepe",
            },
            {
                id: "pasted-7",
                gameNumber: 7,
                discipline: "smíšená čtyřhra",
                gameMode: "doubles",
                homePlayers: ["Slosiariková Sofia", "Salutt David"],
                awayPlayers: ["Vitman Andjela", "Lundsgaard Calvin"],
                homeDisplayName: "Slosiariková Sofia, Salutt David",
                awayDisplayName: "Vitman Andjela, Lundsgaard Calvin",
            },
        ]);
    });
});
