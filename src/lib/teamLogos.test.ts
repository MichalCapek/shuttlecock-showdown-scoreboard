import { describe, expect, it } from "vitest";
import {
    getAvailableAwayLogos,
    getSelectableAwayLogos,
    loadAwayLogo,
    normalizeLogoFileName,
} from "./teamLogos";

describe("normalizeLogoFileName", () => {
    it("strips assets/ prefix and whitespace", () => {
        expect(normalizeLogoFileName("  assets/KLI_logo.png  ")).toBe("KLI_logo.png");
        expect(normalizeLogoFileName("/BRN_SLA_logo.png")).toBe("BRN_SLA_logo.png");
    });
});

describe("loadAwayLogo", () => {
    it("loads a known asset by file name", async () => {
        const url = await loadAwayLogo("KLI_logo.png");
        expect(url).toBeTruthy();
        expect(typeof url).toBe("string");
    });

    it("loads when extension is omitted", async () => {
        const url = await loadAwayLogo("KLI_logo");
        expect(url).toBeTruthy();
    });

    it("returns null for missing files", async () => {
        expect(await loadAwayLogo("does-not-exist.png")).toBeNull();
        expect(await loadAwayLogo("")).toBeNull();
    });

    it("lists bundled away logos", () => {
        const logos = getAvailableAwayLogos();
        expect(logos).toContain("kli_logo.png");
        expect(logos).toContain("bkbenatky_logo.png");
        expect(logos).toContain("unity_brno_logo.png");
        expect(logos).toContain("bo_chance_ostrava_logo.png");
    });

    it("excludes home, sponsor, and icon assets from selectable away logos", () => {
        const selectable = getSelectableAwayLogos();
        expect(selectable).toContain("unity_brno_logo.png");
        expect(selectable).toContain("bo_chance_ostrava_logo.png");
        expect(selectable).toContain("meteor_praha_logo.png");
        expect(selectable).toContain("kli_logo.png");
        expect(selectable).not.toContain("bkbenatky_logo.png");
        expect(selectable).not.toContain("benatky_logo.gif");
        expect(selectable).not.toContain("shuttlecock.png");
        expect(selectable).not.toContain("victor-logo.png");
        expect(selectable).not.toContain("cr_project_logo_new.png");
    });
});
