import { useMatchInfo } from "@/hooks/useMatchInfo";
import { useSponsorLogoUrls } from "@/hooks/useSponsorLogoUrls";
import { useSponsorRotation } from "@/hooks/useSponsorRotation";
import { resolveEnabledSponsors } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

export type SponsorAreaVariant = "scoreboard" | "dashboard";

type SponsorAreaProps = {
    variant?: SponsorAreaVariant;
};

const SponsorArea = ({ variant = "scoreboard" }: SponsorAreaProps) => {
    const { matchInfo } = useMatchInfo();
    const enabledSponsors = resolveEnabledSponsors(matchInfo);
    const logoUrls = useSponsorLogoUrls(enabledSponsors);
    const activeIndex = useSponsorRotation(enabledSponsors.length);

    if (enabledSponsors.length === 0) {
        return null;
    }

    if (variant === "dashboard") {
        return (
            <div className="flex h-full w-full flex-col flex-wrap items-center justify-center gap-2 px-3 py-3 xs:gap-3 sm:flex-row sm:gap-4 md:gap-6">
                <span className="shrink-0 text-center text-xs font-medium text-white/90 xs:text-sm sm:text-base">
                    Partneři klubu:
                </span>
                <div className="flex max-w-full flex-wrap items-center justify-center gap-3 xs:gap-4 sm:gap-5 md:gap-6">
                    {enabledSponsors.map((sponsor, index) => {
                        const src = logoUrls.get(sponsor.fileName);
                        if (!src) return null;
                        return (
                            <div
                                key={sponsor.fileName}
                                className={cn(
                                    "shrink-0 transition-all duration-500",
                                    index === activeIndex
                                        ? "scale-105 opacity-100"
                                        : "scale-100 opacity-30"
                                )}
                            >
                                <img
                                    src={src}
                                    alt={sponsor.label}
                                    className="h-7 w-auto max-w-[5rem] object-contain xs:h-8 sm:h-10 md:h-12"
                                />
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="flex w-full items-center justify-center gap-4 py-1 sm:gap-6 md:gap-8">
            <span className="text-xs font-medium uppercase tracking-wider text-white/40 sm:text-sm">
                Partneři
            </span>
            <div className="flex items-center gap-5 sm:gap-6 md:gap-8">
                {enabledSponsors.map((sponsor, index) => {
                    const src = logoUrls.get(sponsor.fileName);
                    if (!src) return null;
                    return (
                        <img
                            key={sponsor.fileName}
                            src={src}
                            alt={sponsor.label}
                            className={cn(
                                "scoreboard-tv-sponsor-logo transition-opacity duration-500",
                                index === activeIndex ? "opacity-100" : "opacity-35"
                            )}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default SponsorArea;