export type DisplayBackground = "white" | "transparent";

export function resolveShowOverallScore(param: string | null): boolean {
    if (param === null) return true;

    const normalized = param.toLowerCase();
    if (["0", "false", "no", "off"].includes(normalized)) return false;
    if (["1", "true", "yes", "on"].includes(normalized)) return true;

    return true;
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
