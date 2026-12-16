import { FIRESTORE_DOCS } from "@/constants";

const STORAGE_PREFIX = "scoreboard_admin_auth_v1:";
export const ADMIN_AUTH_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface StoredAdminAuth {
    expiresAt: number;
}

function getStorageKey(adminDocId: string): string {
    return `${STORAGE_PREFIX}${adminDocId}`;
}

export function readValidAdminAuth(
    adminDocId: string,
    now = Date.now(),
    storage: Pick<Storage, "getItem" | "removeItem"> | undefined = typeof window !== "undefined"
        ? window.localStorage
        : undefined
): boolean {
    if (!storage) return false;
    const key = getStorageKey(adminDocId);
    try {
        const raw = storage.getItem(key);
        if (!raw) return false;
        const parsed = JSON.parse(raw) as Partial<StoredAdminAuth>;
        if (typeof parsed.expiresAt !== "number" || parsed.expiresAt <= now) {
            storage.removeItem(key);
            return false;
        }
        return true;
    } catch {
        return false;
    }
}

export function hasPersistedAdminAuth(
    adminDocId: string,
    now = Date.now(),
    storage?: Pick<Storage, "getItem" | "removeItem">
): boolean {
    if (readValidAdminAuth(adminDocId, now, storage)) {
        return true;
    }
    if (adminDocId !== FIRESTORE_DOCS.GLOBAL) {
        return readValidAdminAuth(FIRESTORE_DOCS.GLOBAL, now, storage);
    }
    return false;
}

export function persistAdminAuth(
    adminDocId: string,
    now = Date.now(),
    storage: Pick<Storage, "setItem"> | undefined = typeof window !== "undefined"
        ? window.localStorage
        : undefined
): void {
    if (!storage) return;
    try {
        const payload: StoredAdminAuth = { expiresAt: now + ADMIN_AUTH_TTL_MS };
        storage.setItem(getStorageKey(adminDocId), JSON.stringify(payload));
    } catch {
        // Ignore storage quota / private mode errors
    }
}
