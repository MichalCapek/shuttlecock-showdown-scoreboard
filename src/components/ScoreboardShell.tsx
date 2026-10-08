import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ScoreboardShellProps {
    header: ReactNode;
    overallScore: ReactNode;
    courts: ReactNode[];
    footer: ReactNode;
}

function courtDensityClass(count: number): string {
    if (count >= 5) return "scoreboard-arena--courts-5";
    if (count >= 4) return "scoreboard-arena--courts-4";
    if (count >= 3) return "scoreboard-arena--courts-3";
    if (count === 2) return "scoreboard-arena--courts-2";
    return "scoreboard-arena--courts-1";
}

/** Column count matches visible courts so panels always span the full width. */
function courtsGridClass(count: number): string {
    if (count <= 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2";
    if (count === 3) return "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";
    if (count === 4) return "grid-cols-1 sm:grid-cols-2";
    return "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";
}

export const ScoreboardShell = ({
    header,
    overallScore,
    courts,
    footer,
}: ScoreboardShellProps) => {
    const densityClass = courtDensityClass(courts.length);

    return (
        <div
            className={cn(
                "scoreboard-arena flex h-dvh w-full flex-col overflow-hidden text-white",
                densityClass
            )}
        >
            <div className="h-0.5 shrink-0 bg-gradient-to-r from-brand-blue via-white/40 to-brand-red" />

            <header
                className={cn(
                    "relative shrink-0 border-b border-white/10",
                    "px-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]",
                    "py-1 sm:py-1.5"
                )}
            >
                {header}
            </header>

            <section className="relative shrink-0 border-b border-white/10 px-2 py-1.5 sm:px-4 sm:py-2">
                {overallScore}
            </section>

            <main
                className={cn(
                    "scoreboard-courts-grid grid min-h-0 w-full flex-1 gap-2 px-2 py-2 sm:gap-3 sm:px-3 sm:py-3",
                    courtsGridClass(courts.length)
                )}
            >
                {courts.map((court, index) => (
                    <div
                        key={index}
                        className={cn(
                            "scoreboard-court-cell flex min-h-0 min-w-0 flex-col",
                            "rounded-xl border border-white/10 bg-white/[0.04] sm:rounded-2xl"
                        )}
                    >
                        {court}
                    </div>
                ))}
            </main>

            <footer
                className={cn(
                    "shrink-0 border-t border-white/10 bg-black/30",
                    "px-[max(0.5rem,env(safe-area-inset-left))] pr-[max(0.5rem,env(safe-area-inset-right))]",
                    "pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 sm:pt-2"
                )}
            >
                {footer}
            </footer>
        </div>
    );
};

export default ScoreboardShell;
