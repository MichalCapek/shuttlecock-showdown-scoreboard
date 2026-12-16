import { describe, expect, it } from "vitest";
import {
    ADMIN_AUTH_TTL_MS,
    hasPersistedAdminAuth,
    persistAdminAuth,
    readValidAdminAuth,
} from "./adminAuthStorage";

function createMemoryStorage() {
    const map = new Map<string, string>();
    return {
        getItem: (key: string) => map.get(key) ?? null,
        setItem: (key: string, value: string) => {
            map.set(key, value);
        },
        removeItem: (key: string) => {
            map.delete(key);
        },
    };
}

describe("adminAuthStorage", () => {
    it("persists auth for 24 hours and expires after TTL", () => {
        const storage = createMemoryStorage();
        const t0 = 1_700_000_000_000;

        persistAdminAuth("court1", t0, storage);

        expect(readValidAdminAuth("court1", t0 + 1000, storage)).toBe(true);
        expect(readValidAdminAuth("court1", t0 + ADMIN_AUTH_TTL_MS - 1, storage)).toBe(true);
        expect(readValidAdminAuth("court1", t0 + ADMIN_AUTH_TTL_MS, storage)).toBe(false);
    });

    it("grants access to local courts when global admin is authenticated", () => {
        const storage = createMemoryStorage();
        const t0 = 1_700_000_000_000;

        persistAdminAuth("global", t0, storage);

        expect(hasPersistedAdminAuth("global", t0 + 1000, storage)).toBe(true);
        expect(hasPersistedAdminAuth("court1", t0 + 1000, storage)).toBe(true);
        expect(hasPersistedAdminAuth("court5", t0 + 1000, storage)).toBe(true);
    });

    it("does not grant global or other court access from a single court auth", () => {
        const storage = createMemoryStorage();
        const t0 = 1_700_000_000_000;

        persistAdminAuth("court1", t0, storage);

        expect(hasPersistedAdminAuth("court1", t0 + 1000, storage)).toBe(true);
        expect(hasPersistedAdminAuth("court2", t0 + 1000, storage)).toBe(false);
        expect(hasPersistedAdminAuth("global", t0 + 1000, storage)).toBe(false);
    });
});
