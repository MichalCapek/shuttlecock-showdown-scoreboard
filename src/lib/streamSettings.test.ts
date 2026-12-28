import { describe, expect, it } from "vitest";
import {
    resolveDisplayBackground,
    resolveShowOverallScore,
    resolveSponsorRotationMs,
} from "./streamSettings";

describe("resolveShowOverallScore", () => {
    it("shows overall score by default", () => {
        expect(resolveShowOverallScore(null)).toBe(true);
    });

    it("parses truthy values", () => {
        expect(resolveShowOverallScore("1")).toBe(true);
        expect(resolveShowOverallScore("true")).toBe(true);
        expect(resolveShowOverallScore("yes")).toBe(true);
        expect(resolveShowOverallScore("on")).toBe(true);
    });

    it("parses falsy values", () => {
        expect(resolveShowOverallScore("0")).toBe(false);
        expect(resolveShowOverallScore("false")).toBe(false);
        expect(resolveShowOverallScore("no")).toBe(false);
        expect(resolveShowOverallScore("off")).toBe(false);
    });

    it("falls back to shown for invalid values", () => {
        expect(resolveShowOverallScore("maybe")).toBe(true);
    });
});

describe("resolveDisplayBackground", () => {
    it("uses the provided default when param is absent", () => {
        expect(resolveDisplayBackground(null, "white")).toBe("white");
        expect(resolveDisplayBackground(null, "transparent")).toBe("transparent");
    });

    it("parses transparent values", () => {
        expect(resolveDisplayBackground("transparent", "white")).toBe("transparent");
        expect(resolveDisplayBackground("0", "white")).toBe("transparent");
        expect(resolveDisplayBackground("clear", "white")).toBe("transparent");
    });

    it("parses white values", () => {
        expect(resolveDisplayBackground("white", "transparent")).toBe("white");
        expect(resolveDisplayBackground("1", "transparent")).toBe("white");
        expect(resolveDisplayBackground("opaque", "transparent")).toBe("white");
    });

    it("falls back to default for invalid values", () => {
        expect(resolveDisplayBackground("maybe", "white")).toBe("white");
    });
});

describe("resolveSponsorRotationMs", () => {
    it("uses default when param is absent", () => {
        expect(resolveSponsorRotationMs(null)).toBe(3000);
        expect(resolveSponsorRotationMs(null, 5000)).toBe(5000);
    });

    it("parses milliseconds with bounds", () => {
        expect(resolveSponsorRotationMs("8000")).toBe(8000);
        expect(resolveSponsorRotationMs("100")).toBe(500);
        expect(resolveSponsorRotationMs("999999")).toBe(120_000);
        expect(resolveSponsorRotationMs("not-a-number")).toBe(3000);
    });
});
