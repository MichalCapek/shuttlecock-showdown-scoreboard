import { LayoutDashboard, Settings } from "lucide-react";
import { COURT_ID_LIST, getCourtLabel } from "@/lib/courts";

export const ADMIN_NAV_ITEMS = [
    { href: "/admin", label: "Globální", icon: Settings, exact: true },
    ...COURT_ID_LIST.map((courtId) => ({
        href: `/admin/${courtId}`,
        label: getCourtLabel(courtId),
        icon: LayoutDashboard,
        exact: false,
    })),
] as const;
