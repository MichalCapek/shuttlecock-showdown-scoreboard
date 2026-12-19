import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpDown, Pencil, Users, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { CourtSide, CourtTrackerState, GameMode, PlayerSlot } from "@/types";
import {
    getSinglesPositions,
    resolveCourtPlayerName,
    resolveCourtSinglesNameForSide,
    SLOT_POSITIONS,
    teamForSlot,
    teamOnLeft,
} from "@/lib/courtTrackerRules";
import shuttlecock from "../../../assets/shuttlecock.png";
import { CourtTrackerEditDialog } from "./CourtTrackerEditDialog";
import { BadmintonCourtLines } from "./BadmintonCourtLines";

interface CourtTrackerPanelProps {
    tracker: CourtTrackerState;
    scoreServer: "home" | "away";
    scoreA: number;
    scoreB: number;
    teamAName: string;
    teamBName: string;
    onSetGameMode: (mode: GameMode) => void;
    onSwapPartnersOnSide: (side: CourtSide) => void;
    onSavePlayers: (players: Record<PlayerSlot, string>) => void;
    onSyncServerFromScore: (team: "A" | "B") => void;
    onSyncServerPosition: (serverTeam: "A" | "B", scoreA: number, scoreB: number) => void;
    onToggleServer: () => void;
}

function PlayerChip({
    name,
    isServer,
    onClick,
}: {
    name: string;
    isServer: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "pointer-events-auto inline-flex w-max max-w-full items-start gap-1 rounded-md border bg-white/95 px-1.5 py-0.5 text-left text-emerald-900 shadow-sm transition-all active:scale-95 md:px-2.5 md:py-1",
                isServer
                    ? "border-amber-400 ring-2 ring-amber-400/60"
                    : "border-white/80 hover:bg-white"
            )}
        >
            {isServer && (
                <img src={shuttlecock} alt="" className="mt-0.5 h-2.5 w-2.5 shrink-0 object-contain md:h-4 md:w-4" />
            )}
            <span className="whitespace-normal break-words text-[10px] font-bold leading-tight sm:text-[11px] md:text-sm lg:text-base">
                {name}
            </span>
        </button>
    );
}

function PartnerSwapButton({ onClick, className }: { onClick: () => void; className?: string }) {
    return (
        <button
            type="button"
            onClick={(e) => {
                e.stopPropagation();
                onClick();
            }}
            className={cn(
                "pointer-events-auto relative z-50 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/80 bg-white/95 text-emerald-800 shadow-sm transition-transform active:scale-95 md:h-7 md:w-7",
                className
            )}
            aria-label="Prohodit partnery na této straně"
        >
            <ArrowUpDown className="h-2.5 w-2.5 md:h-3.5 md:w-3.5" />
        </button>
    );
}

export function CourtTrackerPanel({
    tracker,
    scoreServer,
    scoreA,
    scoreB,
    teamAName,
    teamBName,
    onSetGameMode,
    onSwapPartnersOnSide,
    onSavePlayers,
    onSyncServerFromScore,
    onSyncServerPosition,
    onToggleServer,
}: CourtTrackerPanelProps) {
    const [showEdit, setShowEdit] = useState(false);
    const isSingles = tracker.gameMode === "singles";
    const serverTeam = scoreServer === "home" ? "A" : "B";

    useEffect(() => {
        onSyncServerPosition(serverTeam, scoreA, scoreB);
    }, [serverTeam, scoreA, scoreB, tracker.teamASide, tracker.gameMode, onSyncServerPosition]);

    const singlesLayout = useMemo(
        () => getSinglesPositions(serverTeam, tracker.teamASide, scoreA, scoreB),
        [serverTeam, tracker.teamASide, scoreA, scoreB]
    );

    const homeOnLeft = teamOnLeft("A", tracker.teamASide);
    const leftTeamName = homeOnLeft ? teamAName : teamBName;
    const rightTeamName = homeOnLeft ? teamBName : teamAName;
    const getTeamName = (team: "A" | "B") => (team === "A" ? teamAName : teamBName);
    const getCourtPlayerName = (slot: PlayerSlot) =>
        resolveCourtPlayerName(slot, tracker, getTeamName);
    const getCourtSinglesNameForSide = (side: CourtSide) =>
        resolveCourtSinglesNameForSide(side, tracker, getTeamName);
    const getSlotPlaceholder = (slot: PlayerSlot) => getTeamName(teamForSlot(slot, tracker.teamASide));

    const handleSlotClick = (slot: PlayerSlot) => {
        const team = teamForSlot(slot, tracker.teamASide);
        if (team !== serverTeam) {
            onSyncServerFromScore(team);
        }
        onSyncServerPosition(team, scoreA, scoreB);
    };

    const doublesSlots: PlayerSlot[] = ["leftTop", "leftBottom", "rightTop", "rightBottom"];

    return (
        <div className="court-tracker-panel mx-2 mt-1.5 sm:mx-3 md:mx-0 md:mt-0">
            <div className="mb-1.5 flex shrink-0 items-center justify-between gap-1">
                <span className="admin-section-label">Sledování kurtu</span>
                <div className="flex items-center gap-1">
                    <Button
                        variant={isSingles ? "default" : "outline"}
                        size="sm"
                        onClick={() => onSetGameMode("singles")}
                        className={cn(
                            "court-control-btn gap-1 px-2 text-[10px] md:px-2.5 md:text-xs",
                            isSingles
                                ? "bg-brand-blue hover:bg-brand-blue/90"
                                : "admin-outline-btn"
                        )}
                    >
                        <User className="h-3 w-3 md:h-3.5 md:w-3.5" />
                        Dvouhra
                    </Button>
                    <Button
                        variant={!isSingles ? "default" : "outline"}
                        size="sm"
                        onClick={() => onSetGameMode("doubles")}
                        className={cn(
                            "court-control-btn gap-1 px-2 text-[10px] md:px-2.5 md:text-xs",
                            !isSingles
                                ? "bg-brand-blue hover:bg-brand-blue/90"
                                : "admin-outline-btn"
                        )}
                    >
                        <Users className="h-3 w-3 md:h-3.5 md:w-3.5" />
                        Čtyřhra
                    </Button>
                </div>
            </div>

            <div className="court-stage-wrap">
                <div className="court-stage relative overflow-hidden rounded-lg border-2 border-emerald-900/50 bg-gradient-to-b from-emerald-500 to-emerald-700 shadow-inner">
                    <BadmintonCourtLines isSingles={isSingles} />

                    <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-emerald-800 shadow-sm md:text-[10px]">
                        Síť
                    </div>

                    <span
                        className={cn(
                            "absolute left-1.5 top-1 max-w-[44%] break-words text-[9px] font-semibold leading-tight md:text-xs",
                            homeOnLeft ? "text-brand-blue" : "text-brand-red"
                        )}
                    >
                        {leftTeamName}
                    </span>
                    <span
                        className={cn(
                            "absolute right-1.5 top-1 max-w-[44%] break-words text-right text-[9px] font-semibold leading-tight md:text-xs",
                            homeOnLeft ? "text-brand-red" : "text-brand-blue"
                        )}
                    >
                        {rightTeamName}
                    </span>

                    {isSingles ? (
                        <>
                            {[singlesLayout.serverSlot, singlesLayout.receiverSlot].map((slot) => {
                                const isServer = slot === singlesLayout.serverSlot;
                                const side = slot.startsWith("left") ? "left" : "right";
                                const name = getCourtSinglesNameForSide(side as CourtSide);

                                return (
                                    <div key={slot} className={cn("absolute z-20 max-w-[42%]", SLOT_POSITIONS[slot])}>
                                        <PlayerChip
                                            name={name}
                                            isServer={isServer}
                                            onClick={() => handleSlotClick(slot)}
                                        />
                                    </div>
                                );
                            })}
                        </>
                    ) : (
                        <>
                            <PartnerSwapButton
                                onClick={() => onSwapPartnersOnSide("left")}
                                className="absolute left-1/4 top-1/2 -translate-x-1/2 -translate-y-1/2"
                            />
                            <PartnerSwapButton
                                onClick={() => onSwapPartnersOnSide("right")}
                                className="absolute left-3/4 top-1/2 -translate-x-1/2 -translate-y-1/2"
                            />
                            {doublesSlots.map((slot) => (
                                <div
                                    key={slot}
                                    className={cn("pointer-events-none absolute z-20 max-w-[42%]", SLOT_POSITIONS[slot])}
                                >
                                    <PlayerChip
                                        name={getCourtPlayerName(slot)}
                                        isServer={tracker.serverSlot === slot}
                                        onClick={() => handleSlotClick(slot)}
                                    />
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>

            <div className="mt-1.5 flex shrink-0 gap-1.5">
                <Button
                    size="sm"
                    onClick={onToggleServer}
                    className="court-control-btn flex-1 gap-1 border-amber-400 bg-amber-400 px-2 text-[10px] font-semibold text-black hover:bg-amber-500 md:text-xs"
                >
                    <span className="inline-flex items-center gap-0.5">
                        <ArrowLeft className="h-3 w-3 md:h-3.5 md:w-3.5" />
                        <ArrowRight className="h-3 w-3 md:h-3.5 md:w-3.5" />
                    </span>
                    Servis
                </Button>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowEdit(true)}
                    className="admin-outline-btn court-control-btn flex-1 gap-1 px-2 text-[10px] md:text-xs"
                >
                    <Pencil className="h-3 w-3 md:h-3.5 md:w-3.5" />
                    Jména hráčů
                </Button>
            </div>

            <CourtTrackerEditDialog
                open={showEdit}
                onOpenChange={setShowEdit}
                tracker={tracker}
                getSlotPlaceholder={getSlotPlaceholder}
                onSave={onSavePlayers}
            />
        </div>
    );
}
