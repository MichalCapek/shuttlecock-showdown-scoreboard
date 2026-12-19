const { onRequest } = require("firebase-functions/v2/https");

const CBAS_API_BASE = "https://is.czechbadminton.cz/api/public-zone/tournaments";
const ALLOWED_PREFIXES = ["/matches/", "/games/withrosters"];

exports.cbasProxy = onRequest(
    {
        region: "europe-west1",
        invoker: "public",
        cors: true,
        timeoutSeconds: 15,
        memory: "256MiB",
    },
    async (req, res) => {
        if (req.method !== "GET") {
            res.status(405).json({ error: "Method Not Allowed" });
            return;
        }

        const subpath = req.originalUrl.replace(/^\/api\/cbas/, "");
        const isAllowed = ALLOWED_PREFIXES.some((prefix) => subpath.startsWith(prefix));
        if (!isAllowed) {
            res.status(400).json({ error: "Unsupported ČBaS endpoint" });
            return;
        }

        try {
            const upstream = await fetch(`${CBAS_API_BASE}${subpath}`, {
                headers: { Accept: "application/json" },
            });

            const body = await upstream.text();
            res.status(upstream.status);
            res.set(
                "Content-Type",
                upstream.headers.get("content-type") || "application/json; charset=utf-8"
            );
            res.set("Cache-Control", "public, max-age=60");
            res.send(body);
        } catch (err) {
            console.error("ČBaS proxy error:", err);
            res.status(502).json({ error: "Failed to fetch data from ČBaS" });
        }
    }
);
