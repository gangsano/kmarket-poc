import { googlePlacesTextSearchV1 } from "../lib/googlePlacesTextSearch.js";

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(e);
      }
    });
    req.on("error", reject);
  });
}

/**
 * Vercel Serverless: Places API (New) v1 Text Search 프록시
 * POST /api/get-places  Body: { "textQuery": "...", optional overrides }
 * 환경 변수: GOOGLE_PLACES_API_KEY (Places API New 사용 권한)
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Server misconfiguration: missing GOOGLE_PLACES_API_KEY" });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return res.status(400).json({ error: "Invalid JSON body" });
  }

  const textQuery = typeof body.textQuery === "string" ? body.textQuery : "";
  if (!textQuery.trim()) {
    return res.status(400).json({ error: "Missing or empty textQuery" });
  }

  const { textQuery: _t, ...overrides } = body;

  try {
    const data = await googlePlacesTextSearchV1(textQuery, apiKey, overrides);
    return res.status(200).json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Internal Server Error";
    return res.status(502).json({ error: message });
  }
}
