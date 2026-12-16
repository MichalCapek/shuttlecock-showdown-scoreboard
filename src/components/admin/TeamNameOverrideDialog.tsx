import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import type { CbasGame } from "@/types";

interface TeamNameOverrideDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    teamAName: string;
    teamBName: string;
    onTeamAChange: (value: string) => void;
    onTeamBChange: (value: string) => void;
    onSave: () => void;
    onClear?: () => void;
    cbasGames?: CbasGame[];
    onSelectCbasGame?: (game: CbasGame) => void;
}

export function TeamNameOverrideDialog({
    open,
    onOpenChange,
    title,
    description,
    teamAName,
    teamBName,
    onTeamAChange,
    onTeamBChange,
    onSave,
    onClear,
    cbasGames,
    onSelectCbasGame,
}: TeamNameOverrideDialogProps) {
    const hasCbasGames = Boolean(cbasGames && cbasGames.length > 0);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="admin-dialog max-h-[90dvh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-white">{title}</DialogTitle>
                    {description && <DialogDescription>{description}</DialogDescription>}
                </DialogHeader>

                <div className="space-y-4 py-2">
                    {hasCbasGames && (
                        <>
                            <div className="space-y-2">
                                <Label className="admin-label">
                                    Načíst ze zápasů ČBaS (kliknutím vyberte)
                                </Label>
                                <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                                    {cbasGames!.map((game) => {
                                        const isSelected =
                                            teamAName.trim() === game.homeDisplayName &&
                                            teamBName.trim() === game.awayDisplayName &&
                                            Boolean(game.homeDisplayName || game.awayDisplayName);
                                        return (
                                            <button
                                                key={game.id}
                                                type="button"
                                                onClick={() => {
                                                    if (onSelectCbasGame) {
                                                        onSelectCbasGame(game);
                                                    } else {
                                                        onTeamAChange(game.homeDisplayName);
                                                        onTeamBChange(game.awayDisplayName);
                                                    }
                                                }}
                                                className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${
                                                    isSelected
                                                        ? "border-sky-400 bg-sky-500/20"
                                                        : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold text-white/90">
                                                        #{game.gameNumber} · {game.discipline}
                                                    </span>
                                                    <Badge
                                                        variant="secondary"
                                                        className={
                                                            game.gameMode === "singles"
                                                                ? "border-0 bg-emerald-500/20 text-[10px] text-emerald-200"
                                                                : "border-0 bg-sky-500/20 text-[10px] text-sky-200"
                                                        }
                                                    >
                                                        {game.gameMode === "singles"
                                                            ? "Dvouhra"
                                                            : "Čtyřhra"}
                                                    </Badge>
                                                </div>
                                                <div className="mt-1 grid grid-cols-1 gap-0.5 text-xs text-white/80 sm:grid-cols-2 sm:gap-2">
                                                    <span className="truncate">
                                                        <span className="text-sky-300">A:</span>{" "}
                                                        {game.homeDisplayName || "—"}
                                                    </span>
                                                    <span className="truncate">
                                                        <span className="text-red-300">B:</span>{" "}
                                                        {game.awayDisplayName || "—"}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <Separator className="admin-separator" />
                        </>
                    )}

                    <div className="space-y-2">
                        <Label htmlFor="override-team-a" className="admin-label">Tým A</Label>
                        <Input
                            id="override-team-a"
                            className="admin-input min-h-[44px] text-base"
                            value={teamAName}
                            onChange={(e) => onTeamAChange(e.target.value)}
                            placeholder="Ponechte prázdné pro výchozí jméno"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="override-team-b" className="admin-label">Tým B</Label>
                        <Input
                            id="override-team-b"
                            className="admin-input min-h-[44px] text-base"
                            value={teamBName}
                            onChange={(e) => onTeamBChange(e.target.value)}
                            placeholder="Ponechte prázdné pro výchozí jméno"
                        />
                    </div>
                </div>

                <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-between">
                    {onClear && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={onClear}
                            className="min-h-[44px] w-full sm:mr-auto sm:w-auto"
                        >
                            Vymazat přepis
                        </Button>
                    )}
                    <div className="flex w-full flex-col gap-2 xs:flex-row xs:justify-end">
                        <Button
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="admin-outline-btn min-h-[44px] w-full xs:w-auto"
                        >
                            Zrušit
                        </Button>
                        <Button
                            onClick={onSave}
                            className="min-h-[44px] w-full bg-brand-blue hover:bg-brand-blue/90 xs:w-auto"
                        >
                            Uložit
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
