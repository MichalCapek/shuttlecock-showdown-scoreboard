import { useEffect, useState } from "react";

const DEFAULT_ROTATION_MS = 3000;

export function useSponsorRotation(enabledCount: number, rotationMs = DEFAULT_ROTATION_MS): number {
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        setActiveIndex(0);
    }, [enabledCount, rotationMs]);

    useEffect(() => {
        if (enabledCount <= 1) return;

        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % enabledCount);
        }, rotationMs);

        return () => clearInterval(timer);
    }, [enabledCount, rotationMs]);

    return enabledCount > 0 ? activeIndex % enabledCount : 0;
}