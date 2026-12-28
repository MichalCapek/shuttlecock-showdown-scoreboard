import { describe, expect, it } from "vitest";
import {
    DEFAULT_SPONSORS,
    getSelectableSponsorAssetFiles,
    loadSponsorLogoUrl,
    parseSponsors,
    resolveEnabledSponsors,
    resolveSponsorsConfig,
} from "./sponsors";

describe("parseSponsors", () => {
    it("returns defaults when value is missing or invalid", () => {
        expect(parseSponsors(undefined)).toEqual(DEFAULT_SPONSORS);
        expect(parseSponsors(null)).toEqual(DEFAULT_SPONSORS);
        expect(parseSponsors("nope")).toEqual(DEFAULT_SPONSORS);
        expect(parseSponsors([])).toEqual(DEFAULT_SPONSORS);
    });

    it("normalizes file names and trims labels", () => {
        expect(
            parseSponsors([
                { fileName: " assets/victor-logo.png ", label: "  Victor  ", enabled: true },
                { fileName: "benatky_logo.gif", label: "", enabled: false },
            ])
        ).toEqual([
            { fileName: "victor-logo.png", label: "Victor", enabled: true },
            { fileName: "benatky_logo.gif", label: "benatky_logo.gif", enabled: false },
        ]);
    });
});

describe("resolveEnabledSponsors", () => {
    it("filters to enabled entries only", () => {
        const config = [
            { fileName: "a.png", label: "A", enabled: true },
            { fileName: "b.png", label: "B", enabled: false },
        ];
        expect(resolveEnabledSponsors({ sponsors: config })).toEqual([config[0]]);
    });

    it("uses defaults when match info has no sponsors", () => {
        expect(resolveEnabledSponsors(null)).toEqual(DEFAULT_SPONSORS);
        expect(resolveSponsorsConfig(undefined)).toEqual(DEFAULT_SPONSORS);
    });
});

describe("loadSponsorLogoUrl", () => {
    it("loads known sponsor assets", async () => {
        const url = await loadSponsorLogoUrl("victor-logo.png");
        expect(url).toBeTruthy();
    });

    it("loads sponsor logos excluded from away team picker", async () => {
        expect(await loadSponsorLogoUrl("benatky_logo.gif")).toBeTruthy();
        expect(await loadSponsorLogoUrl("CR_Project_logo_new.png")).toBeTruthy();
    });

    it("returns null for missing files", async () => {
        expect(await loadSponsorLogoUrl("missing-logo.png")).toBeNull();
    });

    it("lists every bundled asset file for admin picker", () => {
        const files = getSelectableSponsorAssetFiles();
        expect(files).toContain("victor-logo.png");
        expect(files).toContain("benatky_logo.gif");
        expect(files).toContain("kli_logo.png");
        expect(files).toContain("shuttlecock.png");
    });
});