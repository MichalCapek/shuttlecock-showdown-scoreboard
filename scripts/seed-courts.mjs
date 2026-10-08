import { readFileSync } from "node:fs";
import { initializeApp } from "firebase/app";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { getFirestore } from "firebase/firestore";

function loadEnv() {
    const raw = readFileSync(new URL("../.env", import.meta.url), "utf8");
    const env = {};

    for (const line of raw.split("\n")) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) continue;
        const separator = trimmed.indexOf("=");
        if (separator === -1) continue;
        const key = trimmed.slice(0, separator).trim();
        const value = trimmed.slice(separator + 1).trim();
        env[key] = value;
    }

    return env;
}

const env = loadEnv();

const firebaseConfig = {
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID,
    measurementId: env.VITE_FIREBASE_MEASUREMENT_ID,
};

const NEW_COURT_IDS = ["court3", "court4", "court5"];

const DEFAULT_COURT_SCORE = {
    teamA: 0,
    teamB: 0,
    setsA: 0,
    setsB: 0,
    currentSet: 1,
    server: "home",
    pastSets: [],
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function main() {
    const templateAdmin = await getDoc(doc(db, "admin", "court1"));
    const adminPassword = templateAdmin.exists() ? templateAdmin.data().password : null;

    if (!adminPassword) {
        console.warn("Warning: admin/court1 not found; admin passwords will not be created.");
    }

    for (const courtId of NEW_COURT_IDS) {
        const courtRef = doc(db, "courts", courtId);
        const existingCourt = await getDoc(courtRef);

        if (existingCourt.exists()) {
            console.log(`courts/${courtId} already exists — skipped`);
        } else {
            await setDoc(courtRef, DEFAULT_COURT_SCORE);
            console.log(`Created courts/${courtId}`);
        }

        if (!adminPassword) continue;

        const adminRef = doc(db, "admin", courtId);
        const existingAdmin = await getDoc(adminRef);

        if (existingAdmin.exists()) {
            console.log(`admin/${courtId} already exists — skipped`);
        } else {
            await setDoc(adminRef, { password: adminPassword });
            console.log(`Created admin/${courtId} (password copied from court1)`);
        }
    }

    process.exit(0);
}

main().catch((error) => {
    console.error("Failed to seed courts:", error.message);
    process.exit(1);
});
