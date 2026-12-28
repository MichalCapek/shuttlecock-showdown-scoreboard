import { useEffect, useState } from "react";
import type { SponsorEntry } from "@/types";
import { loadSponsorLogoUrl } from "@/lib/sponsors";

export function useSponsorLogoUrls(sponsors: SponsorEntry[]): Map<string, string> {
    const [urls, setUrls] = useState<Map<string, string>>(new Map());

    const fileNamesKey = sponsors.map((s) => s.fileName).join("\0");

    useEffect(() => {
        let cancelled = false;
        const fileNames = fileNamesKey ? fileNamesKey.split("\0") : [];

        void (async () => {
            const pairs = await Promise.all(
                fileNames.map(async (fileName) => {
                    const url = await loadSponsorLogoUrl(fileName);
                    return [fileName, url] as const;
                })
            );
            if (cancelled) return;
            const next = new Map<string, string>();
            for (const [fileName, url] of pairs) {
                if (url) next.set(fileName, url);
            }
            setUrls(next);
        })();

        return () => {
            cancelled = true;
        };
    }, [fileNamesKey]);

    return urls;
}