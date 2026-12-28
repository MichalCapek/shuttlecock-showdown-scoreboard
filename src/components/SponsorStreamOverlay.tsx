import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useMatchInfo } from "@/hooks/useMatchInfo";
import { useSponsorLogoUrls } from "@/hooks/useSponsorLogoUrls";
import { useSponsorRotation } from "@/hooks/useSponsorRotation";
import { resolveEnabledSponsors } from "@/lib/sponsors";
import { resolveDisplayBackground, resolveSponsorRotationMs } from "@/lib/streamSettings";
import { cn } from "@/lib/utils";

export default function SponsorStreamOverlay() {
    const [searchParams] = useSearchParams();
    const { matchInfo, loading } = useMatchInfo();
    const enabledSponsors = resolveEnabledSponsors(matchInfo);
    const logoUrls = useSponsorLogoUrls(enabledSponsors);
    const rotationMs = resolveSponsorRotationMs(searchParams.get("rotationMs"));
    const activeIndex = useSponsorRotation(enabledSponsors.length, rotationMs);
    const background = resolveDisplayBackground(searchParams.get("background"), "transparent");

    const active = enabledSponsors[activeIndex];
    const activeSrc = active ? logoUrls.get(active.fileName) : undefined;

    useEffect(() => {
        document.body.classList.add("stream-overlay");
        if (background === "white") {
            document.body.classList.add("stream-overlay--white");
        }
        return () => {
            document.body.classList.remove("stream-overlay", "stream-overlay--white");
        };
    }, [background]);

    if (loading || enabledSponsors.length === 0 || !activeSrc || !active) {
        return null;
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center p-8">
            <div className="relative flex h-[min(40vh,280px)] w-[min(70vw,480px)] items-center justify-center">
                {enabledSponsors.map((sponsor, index) => {
                    const src = logoUrls.get(sponsor.fileName);
                    if (!src) return null;
                    return (
                        <img
                            key={sponsor.fileName}
                            src={src}
                            alt={sponsor.label}
                            className={cn(
                                "absolute max-h-full max-w-full object-contain transition-opacity duration-700 ease-in-out",
                                index === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
                            )}
                        />
                    );
                })}
            </div>
        </div>
    );
}