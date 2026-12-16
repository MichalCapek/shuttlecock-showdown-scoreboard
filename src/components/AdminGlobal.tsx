import { useEffect, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { Save, RotateCcw, Download, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { useAllCourtsBundle } from "@/hooks/useAllCourtsBundle";
import { useMatchInfo } from "@/hooks/useMatchInfo";
import { useGlobalAdminAuth } from "@/hooks/useAdminAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { CbasGame, MatchInfoWithOverallScore } from "@/types";
import type { CourtId } from "@/lib/courts";
import { getCourtLabel } from "@/lib/courts";
import { FIRESTORE_COLLECTIONS, FIRESTORE_DOCS } from "@/constants";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { CourtSummaryCard } from "@/components/admin/CourtSummaryCard";
import { TeamNameOverrideDialog } from "@/components/admin/TeamNameOverrideDialog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { LoadingScreen } from "@/components/LoadingScreen";
import { getSelectableAwayLogos, loadAwayLogo, normalizeLogoFileName } from "@/lib/teamLogos";
import { resolveTeamName } from "@/lib/scoreboard";
import { isCourtVisibleOnDashboard } from "@/lib/dashboardCourts";
import { fetchCbasMatch } from "@/lib/cbas";

export default function AdminGlobal() {
    const { isAuthed, checkPassword } = useGlobalAdminAuth();
    const { matchInfo, loading: matchLoading } = useMatchInfo();
    const { courts, byId } = useAllCourtsBundle();

    const [draft, setDraft] = useState<MatchInfoWithOverallScore | null>(null);
    const [isDirty, setIsDirty] = useState(false);
    const [activeCourt, setActiveCourt] = useState<CourtId | null>(null);
    const [showResetConfirm, setShowResetConfirm] = useState(false);
    const [resetCourtId, setResetCourtId] = useState<CourtId | null>(null);
    const [saving, setSaving] = useState(false);
    const [cbasUrlInput, setCbasUrlInput] = useState("");
    const [cbasLoading, setCbasLoading] = useState(false);
    const [awayLogoPreview, setAwayLogoPreview] = useState<string | null>(null);
    const [tempOverride, setTempOverride] = useState({
        teamANameOverride: "",
        teamBNameOverride: "",
    });

    const selectableAwayLogos = getSelectableAwayLogos();
    const normalizedAwayLogo = normalizeLogoFileName(draft?.awayLogo || "").toLowerCase();
    const awayLogoOptions =
        normalizedAwayLogo && !selectableAwayLogos.includes(normalizedAwayLogo)
            ? [normalizedAwayLogo, ...selectableAwayLogos]
            : selectableAwayLogos;

    useEffect(() => {
        if (matchInfo && !isDirty) {
            setDraft(matchInfo);
            setCbasUrlInput(matchInfo.cbasMatchUrl || "");
        }
    }, [matchInfo, isDirty]);

    useEffect(() => {
        let cancelled = false;
        const logoName = draft?.awayLogo || "";
        if (!logoName) {
            setAwayLogoPreview(null);
            return;
        }
        void loadAwayLogo(logoName).then((url) => {
            if (!cancelled) setAwayLogoPreview(url);
        });
        return () => {
            cancelled = true;
        };
    }, [draft?.awayLogo]);

    const handleInputChange = (key: keyof MatchInfoWithOverallScore, value: string | number) => {
        setIsDirty(true);
        setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
    };

    const handleSubmit = async () => {
        if (!draft) {
            toast.error("Data nejsou připravena");
            return;
        }

        setSaving(true);
        try {
            await updateDoc(doc(db, FIRESTORE_COLLECTIONS.MATCH, FIRESTORE_DOCS.GLOBAL), { ...draft });
            setIsDirty(false);
            toast.success("Změny uloženy");
        } catch (err) {
            console.error("Chyba při ukládání:", err);
            toast.error("Nastala chyba při ukládání");
        } finally {
            setSaving(false);
        }
    };

    const handleLoadCbas = async () => {
        if (!cbasUrlInput.trim()) {
            toast.error("Zadejte URL utkání z czechbadminton.cz");
            return;
        }
        setCbasLoading(true);
        try {
            const result = await fetchCbasMatch(cbasUrlInput);
            await updateDoc(doc(db, FIRESTORE_COLLECTIONS.MATCH, FIRESTORE_DOCS.GLOBAL), {
                cbasMatchUrl: result.matchUrl,
                cbasGames: result.games,
            });
            setCbasUrlInput(result.matchUrl);
            setDraft((prev) =>
                prev
                    ? {
                          ...prev,
                          cbasMatchUrl: result.matchUrl,
                          cbasGames: result.games,
                      }
                    : prev
            );
            toast.success(
                `Načteno ${result.games.length} zápasů z ČBaS a rozesláno do všech administrací`
            );
        } catch (err) {
            console.error("Chyba při načítání z ČBaS:", err);
            toast.error(
                err instanceof Error ? err.message : "Nepodařilo se načíst zápasy z ČBaS"
            );
        } finally {
            setCbasLoading(false);
        }
    };

    const handleClearCbas = async () => {
        try {
            await updateDoc(doc(db, FIRESTORE_COLLECTIONS.MATCH, FIRESTORE_DOCS.GLOBAL), {
                cbasMatchUrl: "",
                cbasGames: [],
            });
            setCbasUrlInput("");
            setDraft((prev) =>
                prev
                    ? {
                          ...prev,
                          cbasMatchUrl: "",
                          cbasGames: [],
                      }
                    : prev
            );
            toast.success("Načtené zápasy z ČBaS byly vymazány");
        } catch (err) {
            console.error("Chyba při mazání ČBaS zápasů:", err);
            toast.error("Nepodařilo se vymazat zápasy z ČBaS");
        }
    };

    const handleResetCourts = async () => {
        const results = await Promise.all(courts.map((court) => court.score.resetMatch()));
        setShowResetConfirm(false);
        if (results.some((ok) => !ok)) {
            toast.error("Nepodařilo se resetovat jeden nebo více kurtů");
            return;
        }
        toast.success("Všechny kurty byly resetovány");
    };

    const handleResetSingleCourt = async () => {
        if (!resetCourtId) return;

        const label = getCourtLabel(resetCourtId);
        const ok = await byId[resetCourtId].score.resetMatch();
        setResetCourtId(null);

        if (!ok) {
            toast.error(`Nepodařilo se resetovat ${label}`);
            return;
        }
        toast.success(`${label} byl resetován`);
    };

    const handleDashboardVisibilityChange = async (courtId: CourtId, visible: boolean) => {
        if (!draft) return;

        const dashboardVisibleCourts = {
            ...(draft.dashboardVisibleCourts ?? {}),
            [courtId]: visible,
        };

        setDraft((prev) => (prev ? { ...prev, dashboardVisibleCourts } : prev));

        try {
            await updateDoc(doc(db, FIRESTORE_COLLECTIONS.MATCH, FIRESTORE_DOCS.GLOBAL), {
                dashboardVisibleCourts,
            });
        } catch (err) {
            console.error("Chyba při ukládání viditelnosti kurtu:", err);
            toast.error("Nepodařilo se uložit viditelnost na scoreboardu");
        }
    };

    const handleClearOverrides = async (courtId: CourtId) => {
        const ok = await byId[courtId].overrides.clearOverrideNames();
        if (!ok) {
            toast.error("Nepodařilo se vymazat přepsaná jména");
            return;
        }
        toast.success(`Přepsaná jména na ${getCourtLabel(courtId)} byla vymazána`);
    };

    const openModal = (courtId: CourtId) => {
        const data = byId[courtId].overrides.overrideNames;
        setTempOverride({
            teamANameOverride: data.teamANameOverride || "",
            teamBNameOverride: data.teamBNameOverride || "",
        });
        setActiveCourt(courtId);
    };

    const saveOverride = async () => {
        if (!activeCourt) return;
        const ok = await byId[activeCourt].overrides.saveOverrideNames(
            tempOverride.teamANameOverride,
            tempOverride.teamBNameOverride
        );
        if (!ok) {
            toast.error("Nepodařilo se uložit jména");
            return;
        }
        setActiveCourt(null);
        toast.success("Jména uložena");
    };

    const getTeamName = (courtId: CourtId, team: "A" | "B") => {
        if (!draft) return "—";
        return resolveTeamName(team, draft, byId[courtId].overrides.overrideNames);
    };

    if (!isAuthed) {
        return (
            <AdminLogin
                title="Globální administrace"
                description="Správa turnaje, týmů a celkového skóre"
                onLogin={checkPassword}
            />
        );
    }

    if (matchLoading || !draft) {
        return <LoadingScreen variant="scoreboard" />;
    }

    return (
        <AdminLayout
            title="Globální správa utkání"
            description="Nastavení turnaje, celkového skóre a přehled kurtů"
        >
            <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-6">
                    <Card className="admin-card">
                        <CardHeader>
                            <CardTitle className="admin-card-title">Zápasy z ČBaS</CardTitle>
                            <CardDescription className="admin-card-desc">
                                Zadejte URL utkání z czechbadminton.cz pro načtení hráčů do globální i lokálních administrací
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="cbasUrl" className="admin-label">
                                    URL utkání (ČBaS)
                                </Label>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Input
                                        id="cbasUrl"
                                        className="admin-input flex-1"
                                        value={cbasUrlInput}
                                        onChange={(e) => setCbasUrlInput(e.target.value)}
                                        placeholder="https://www.czechbadminton.cz/match/..."
                                        disabled={cbasLoading}
                                    />
                                    <Button
                                        type="button"
                                        onClick={handleLoadCbas}
                                        disabled={cbasLoading}
                                        className="min-h-[44px] shrink-0 gap-2 bg-brand-blue hover:bg-brand-blue/90"
                                    >
                                        {cbasLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Download className="h-4 w-4" />
                                        )}
                                        {cbasLoading ? "Načítám…" : "Načíst"}
                                    </Button>
                                </div>
                            </div>

                            {draft.cbasGames && draft.cbasGames.length > 0 && (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="admin-muted text-xs font-medium">
                                            Načtené zápasy ({draft.cbasGames.length})
                                        </span>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={handleClearCbas}
                                            className="h-8 gap-1 px-2 text-xs text-red-300 hover:bg-red-500/10 hover:text-red-200"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Vymazat
                                        </Button>
                                    </div>
                                    <div className="space-y-1.5">
                                        {draft.cbasGames.map((game: CbasGame) => (
                                            <div
                                                key={game.id}
                                                className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-semibold text-white/90">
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
                                                <div className="mt-1 grid grid-cols-1 gap-0.5 text-white/80 sm:grid-cols-2 sm:gap-2">
                                                    <span className="truncate">
                                                        <span className="text-sky-300">A:</span>{" "}
                                                        {game.homeDisplayName || "—"}
                                                    </span>
                                                    <span className="truncate">
                                                        <span className="text-red-300">B:</span>{" "}
                                                        {game.awayDisplayName || "—"}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="admin-card">
                    <CardHeader>
                        <CardTitle className="admin-card-title">Nastavení zápasu</CardTitle>
                        <CardDescription className="admin-card-desc">
                            Informace zobrazené na scoreboardu
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <fieldset className="space-y-4">
                            <legend className="admin-fieldset-legend">Turnaj</legend>
                            <div className="space-y-2">
                                <Label htmlFor="title" className="admin-label">Název turnaje</Label>
                                <Input
                                    id="title"
                                    className="admin-input"
                                    value={draft.title}
                                    onChange={(e) => handleInputChange("title", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="round" className="admin-label">Kolo</Label>
                                <Input
                                    id="round"
                                    className="admin-input"
                                    value={draft.round}
                                    onChange={(e) => handleInputChange("round", e.target.value)}
                                />
                            </div>
                        </fieldset>

                        <Separator className="admin-separator" />

                        <fieldset className="space-y-4">
                            <legend className="admin-fieldset-legend">Týmy</legend>
                            <div className="space-y-2">
                                <Label htmlFor="teamA" className="admin-label">Tým A (domácí)</Label>
                                <Input
                                    id="teamA"
                                    className="admin-input"
                                    value={draft.teamAName}
                                    onChange={(e) => handleInputChange("teamAName", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="teamB" className="admin-label">Tým B (hosté)</Label>
                                <Input
                                    id="teamB"
                                    className="admin-input"
                                    value={draft.teamBName}
                                    onChange={(e) => handleInputChange("teamBName", e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="awayLogo" className="admin-label">Logo B (hosté)</Label>
                                <div className="flex items-center gap-3">
                                    <select
                                        id="awayLogo"
                                        className="admin-input flex h-10 w-full rounded-md border px-3 py-2 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"
                                        value={normalizedAwayLogo}
                                        onChange={(e) => handleInputChange("awayLogo", e.target.value)}
                                    >
                                        <option value="" className="bg-slate-900 text-white">
                                            — Bez loga —
                                        </option>
                                        {awayLogoOptions.map((fileName) => (
                                            <option
                                                key={fileName}
                                                value={fileName}
                                                className="bg-slate-900 text-white"
                                            >
                                                {fileName}
                                            </option>
                                        ))}
                                    </select>
                                    {awayLogoPreview && (
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-white/25 bg-white p-1">
                                            <img
                                                src={awayLogoPreview}
                                                alt="Náhled loga hostů"
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </fieldset>

                        <Separator className="admin-separator" />

                        <fieldset className="space-y-4">
                            <legend className="admin-fieldset-legend">Celkové skóre utkání</legend>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="overallA" className="admin-label">Skóre A</Label>
                                    <Input
                                        id="overallA"
                                        className="admin-input"
                                        type="number"
                                        min={0}
                                        value={draft.overallScoreA}
                                        onChange={(e) =>
                                            handleInputChange("overallScoreA", parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="overallB" className="admin-label">Skóre B</Label>
                                    <Input
                                        id="overallB"
                                        className="admin-input"
                                        type="number"
                                        min={0}
                                        value={draft.overallScoreB}
                                        onChange={(e) =>
                                            handleInputChange("overallScoreB", parseInt(e.target.value) || 0)
                                        }
                                    />
                                </div>
                            </div>
                        </fieldset>

                        <div className="admin-sticky-save sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-10 -mx-1 px-1 py-2 sm:static sm:mx-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
                            <Button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="min-h-[44px] w-full gap-2 bg-brand-blue hover:bg-brand-blue/90"
                            >
                                <Save className="h-4 w-4" />
                                {saving ? "Ukládám…" : "Uložit změny"}
                            </Button>
                        </div>
                    </CardContent>
                    </Card>
                </div>

                <div className="space-y-4">
                    {courts.map((court) => (
                        <CourtSummaryCard
                            key={court.courtId}
                            courtId={court.courtId}
                            label={getCourtLabel(court.courtId)}
                            data={court.score.score}
                            teamAName={getTeamName(court.courtId, "A")}
                            teamBName={getTeamName(court.courtId, "B")}
                            showOnDashboard={isCourtVisibleOnDashboard(
                                draft.dashboardVisibleCourts,
                                court.courtId
                            )}
                            onShowOnDashboardChange={(visible) =>
                                handleDashboardVisibilityChange(court.courtId, visible)
                            }
                            onEditNames={() => openModal(court.courtId)}
                            onClearOverrides={() => handleClearOverrides(court.courtId)}
                            onReset={() => setResetCourtId(court.courtId)}
                        />
                    ))}

                    <Card className="admin-card admin-danger-card">
                        <CardHeader className="pb-3">
                            <CardTitle className="admin-danger-title text-base">Nebezpečná zóna</CardTitle>
                            <CardDescription className="admin-card-desc">
                                Resetuje skóre, sety a historii na všech kurtách
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button
                                variant="destructive"
                                onClick={() => setShowResetConfirm(true)}
                                className="min-h-[44px] w-full gap-2 xs:w-auto"
                            >
                                <RotateCcw className="h-4 w-4" />
                                Reset všech kurtů
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <TeamNameOverrideDialog
                open={activeCourt !== null}
                onOpenChange={(open) => !open && setActiveCourt(null)}
                title={`Přepsání jmen – ${activeCourt ? getCourtLabel(activeCourt) : ""}`}
                description="Přepsaná jména se zobrazí na vybraném kurtu na scoreboardu, streamu i court view"
                teamAName={tempOverride.teamANameOverride}
                teamBName={tempOverride.teamBNameOverride}
                onTeamAChange={(v) => setTempOverride((p) => ({ ...p, teamANameOverride: v }))}
                onTeamBChange={(v) => setTempOverride((p) => ({ ...p, teamBNameOverride: v }))}
                cbasGames={draft.cbasGames}
                onSave={saveOverride}
            />

            <ConfirmDialog
                open={showResetConfirm}
                onOpenChange={setShowResetConfirm}
                title="Resetovat všechny kurty?"
                description="Tato akce vynuluje skóre, sety i historii na všech kurtách. Nelze ji vrátit zpět."
                confirmLabel="Resetovat všechny kurty"
                destructive
                onConfirm={handleResetCourts}
            />

            <ConfirmDialog
                open={resetCourtId !== null}
                onOpenChange={(open) => !open && setResetCourtId(null)}
                title={resetCourtId ? `Resetovat ${getCourtLabel(resetCourtId)}?` : "Resetovat kurt?"}
                description="Skóre, sety a historie na tomto kurtu budou vynulovány. Sledování kurtu v lokální administraci na zařízení rozhodčího se nezmění."
                confirmLabel="Resetovat kurt"
                destructive
                onConfirm={handleResetSingleCourt}
            />
        </AdminLayout>
    );
}
