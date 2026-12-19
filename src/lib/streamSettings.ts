export type DisplayBackground = "white" | "transparent";

function resolveBooleanParam(param: string | null, defaultValue: boolean): boolean {
    if (param === null) return defaultValue;

    const normalized = param.toLowerCase();
    if (["0", "false", "no", "off"].includes(normalized)) return false;
    if (["1", "true", "yes", "on"].includes(normalized)) return true;

    return defaultValue;
}

export function resolveShowOverallScore(param: string | null): boolean {
    return resolveBooleanParam(param, true);
}

export function resolveUseOverrideNames(param: string | null): boolean {
    return resolveBooleanParam(param, true);
}

export function resolveDisplayBackground(
    param: string | null,
    defaultBackground: DisplayBackground
): DisplayBackground {
    if (param === null) return defaultBackground;

    const normalized = param.toLowerCase();
    if (["transparent", "clear", "none", "0"].includes(normalized)) return "transparent";
    if (["white", "opaque", "1"].includes(normalized)) return "white";

    return defaultBackground;
}

const DEFAULT_SPONSOR_ROTATION_MS = 3000;
const MIN_SPONSOR_ROTATION_MS = 500;
const MAX_SPONSOR_ROTATION_MS = 120_000;

export function resolveSponsorRotationMs(
    param: string | null,
    defaultMs = DEFAULT_SPONSOR_ROTATION_MS
): number {
    if (param === null || param.trim() === "") return defaultMs;

    const parsed = Number.parseInt(param, 10);
    if (!Number.isFinite(parsed)) return defaultMs;
    if (parsed < MIN_SPONSOR_ROTATION_MS) return MIN_SPONSOR_ROTATION_MS;
    if (parsed > MAX_SPONSOR_ROTATION_MS) return MAX_SPONSOR_ROTATION_MS;

    return parsed;
}
