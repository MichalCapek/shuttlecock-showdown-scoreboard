import { normalizeLogoFileName } from "@/lib/teamLogos";
import type { SponsorEntry } from "@/types";

const sponsorAssetModules = import.meta.glob<string>("../../assets/*.{png,gif,jpg,jpeg,webp}", {
    query: "?url",
    import: "default",
});

const sponsorAssetLoaders = new Map<string, () => Promise<string>>();

for (const [modulePath, loader] of Object.entries(sponsorAssetModules)) {
    const baseName = modulePath.split("/").pop();
    if (!baseName) continue;
    sponsorAssetLoaders.set(baseName.toLowerCase(), loader);
}

export const DEFAULT_SPONSORS: SponsorEntry[] = [
    { fileName: "benatky_logo.gif", label: "Město Benátky", enabled: true },
    { fileName: "victor-logo.png", label: "Victor", enabled: true },
    { fileName: "CR_Project_logo_new.png", label: "CR Project", enabled: true },
    { fileName: "Czech_Badminton_logo.jpg", label: "Czech Badminton", enabled: true },
    { fileName: "Stredocesky_kraj_logo.png", label: "Středočeský kraj", enabled: true },
    {
        fileName: "Stredocesky_kraj_prapor_logo.png",
        label: "Středočeský kraj",
        enabled: true,
    },
    { fileName: "ZPS_logo.png", label: "ZPŠ – Zaměstnanecká pojišťovna Škoda", enabled: true },
];

export function parseSponsors(value: unknown): SponsorEntry[] {
    if (!Array.isArray(value)) {
        return [...DEFAULT_SPONSORS];
    }

    const entries: SponsorEntry[] = [];
    for (const item of value) {
        if (!item || typeof item !== "object") continue;
        const row = item as Record<string, unknown>;
        const fileName =
            typeof row.fileName === "string" ? normalizeLogoFileName(row.fileName) : "";
        if (!fileName) continue;
        const label = typeof row.label === "string" && row.label.trim() ? row.label.trim() : fileName;
        const enabled = row.enabled !== false;
        entries.push({ fileName, label, enabled });
    }

    return entries.length > 0 ? entries : [...DEFAULT_SPONSORS];
}

export function getSelectableSponsorAssetFiles(): string[] {
    return [...sponsorAssetLoaders.keys()].sort();
}

export function resolveSponsorsConfig(
    matchInfo: { sponsors?: SponsorEntry[] } | null | undefined
): SponsorEntry[] {
    if (!matchInfo?.sponsors || matchInfo.sponsors.length === 0) {
        return [...DEFAULT_SPONSORS];
    }
    return matchInfo.sponsors;
}

export function resolveEnabledSponsors(
    matchInfo: { sponsors?: SponsorEntry[] } | null | undefined
): SponsorEntry[] {
    return resolveSponsorsConfig(matchInfo).filter((s) => s.enabled);
}

export async function loadSponsorLogoUrl(fileName: string): Promise<string | null> {
    const normalized = normalizeLogoFileName(fileName);
    if (!normalized) return null;

    let loader = sponsorAssetLoaders.get(normalized.toLowerCase());

    if (!loader && !/\.\w+$/.test(normalized)) {
        loader = sponsorAssetLoaders.get(`${normalized.toLowerCase()}.png`);
    }

    if (!loader) {
        if (import.meta.env.DEV) {
            console.warn(
                `[sponsors] Logo file not found: "${fileName}". ` +
                    `Available in assets/: ${getSelectableSponsorAssetFiles().join(", ")}`
            );
        }
        return null;
    }

    return loader();
}