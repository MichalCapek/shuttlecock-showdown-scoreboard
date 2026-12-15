import { useEffect, useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { Save, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { useAllCourtsBundle } from "@/hooks/useAllCourtsBundle";
import { useMatchInfo } from "@/hooks/useMatchInfo";
import { useGlobalAdminAuth } from "@/hooks/useAdminAuth";
import { Button } from "@/components/ui/button";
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
import type { MatchInfoWithOverallScore } from "@/types";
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
