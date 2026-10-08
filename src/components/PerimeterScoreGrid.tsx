import { cn } from "@/lib/utils";
import shuttlecock from "../../assets/shuttlecock.png";

function PerimeterSetScoreCell({
    score,
    isCurrent,
    isServing,
    accent,
    animate,
}: {
    score: number;
    isCurrent: boolean;
    isServing: boolean;
    accent: "blue" | "red";
    animate?: boolean;
}) {
    if (!isCurrent) {
        return (
            <span
                className={cn(
                    "perimeter-score perimeter-set-past",
                    animate && "animate-scoreChange"
                )}
            >
                {score}
            </span>
        );
    }

    return (
        <span
            className={cn(
                "perimeter-score perimeter-set-current",
                accent === "blue" ? "perimeter-set-current--blue" : "perimeter-set-current--red",
                isServing && "perimeter-set-current--serving",
                animate && "animate-scoreChange"
            )}
        >
            {score}
        </span>
    );
}

export function PerimeterScoreRow({
    name,
    scores,
    isServing,
    accent,
    prevScores,
}: {
    name: string;
    scores: number[];
    isServing: boolean;
    accent: "blue" | "red";
    prevScores?: number[];
}) {
    const currentSetIndex = scores.length - 1;

    const shouldAnimate = (value: number, index: number) =>
        prevScores !== undefined &&
        prevScores[index] !== undefined &&
        value > prevScores[index];

    return (
        <>
            <div className="flex min-w-0 items-center">
                <span className="perimeter-team-name truncate">{name}</span>
            </div>

            {scores.map((score, index) => (
                <PerimeterSetScoreCell
                    key={index}
                    score={score}
                    isCurrent={index === currentSetIndex}
                    isServing={isServing && index === currentSetIndex}
                    accent={accent}
                    animate={shouldAnimate(score, index)}
                />
            ))}

            <div className="flex perimeter-server-slot items-center justify-center">
                {isServing && (
                    <span
                        className={cn(
                            "perimeter-serve-indicator",
                            accent === "blue"
                                ? "perimeter-serve-indicator--blue"
                                : "perimeter-serve-indicator--red"
                        )}
                    >
                        <img
                            src={shuttlecock}
                            alt="servis"
                            className="perimeter-shuttlecock"
                            draggable={false}
                        />
                    </span>
                )}
            </div>
        </>
    );
}
