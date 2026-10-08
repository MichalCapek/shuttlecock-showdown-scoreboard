import { cn } from "@/lib/utils";
import shuttlecock from "../../assets/shuttlecock.png";

export function SetScoreCell({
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
                    "stream-overlay-score stream-overlay-set-past",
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
                "stream-overlay-score stream-overlay-set-current",
                accent === "blue"
                    ? "stream-overlay-set-current--blue"
                    : "stream-overlay-set-current--red",
                isServing && "stream-overlay-set-current--serving",
                animate && "animate-scoreChange"
            )}
        >
            {score}
        </span>
    );
}

export function StreamScoreRow({
    name,
    scores,
    isServing,
    nameColumnWidth,
    accent,
    prevScores,
}: {
    name: string;
    scores: number[];
    isServing: boolean;
    nameColumnWidth: number;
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
            <div className="flex min-w-0 items-center" style={{ minWidth: nameColumnWidth }}>
                <span className="stream-overlay-team-name truncate">{name}</span>
            </div>

            {scores.map((score, index) => (
                <SetScoreCell
                    key={index}
                    score={score}
                    isCurrent={index === currentSetIndex}
                    isServing={isServing && index === currentSetIndex}
                    accent={accent}
                    animate={shouldAnimate(score, index)}
                />
            ))}

            <div className="flex w-5 items-center justify-center">
                {isServing && (
                    <img
                        src={shuttlecock}
                        alt="servis"
                        className="h-5 w-5"
                        draggable={false}
                    />
                )}
            </div>
        </>
    );
}
