import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { FIRESTORE_COLLECTIONS, FIRESTORE_DOCS } from "@/constants";
import { hasPersistedAdminAuth, persistAdminAuth } from "@/lib/adminAuthStorage";

export function useAdminAuth(adminDocId: string) {
    const [isAuthed, setIsAuthed] = useState(() => hasPersistedAdminAuth(adminDocId));
    const [loading, setLoading] = useState(false);

    const checkPassword = async (enteredPassword: string) => {
        const ref = doc(db, FIRESTORE_COLLECTIONS.ADMIN, adminDocId);
        const snapshot = await getDoc(ref);
        const data = snapshot.data();
        if (!data || !data.password) return false;

        const isCorrect = data.password === enteredPassword;
        if (isCorrect) {
            persistAdminAuth(adminDocId);
        }
        setIsAuthed(isCorrect);
        return isCorrect;
    };

    useEffect(() => {
        setIsAuthed(hasPersistedAdminAuth(adminDocId));
        setLoading(false);
    }, [adminDocId]);

    return { isAuthed, checkPassword, loading };
}

export function useGlobalAdminAuth() {
    return useAdminAuth(FIRESTORE_DOCS.GLOBAL);
}
