import { googlePlacesTextSearchJson } from "../lib/googlePlacesTextSearch.js";

/**
 * Vercel Serverless: Google Places Text Search 프록시
 * 호출 예: GET /api/get-places?query=gangnam
 * 환경 변수: GOOGLE_PLACES_API_KEY (Vercel Dashboard → Project → Settings → Environment Variables)
 */
export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const query = typeof req.query.query === "string" ? req.query.query : "";
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "Server misconfiguration: missing GOOGLE_PLACES_API_KEY" });
  }

  if (!query.trim()) {
    return res.status(400).json({ error: "Missing or empty query parameter" });
  }

  try {
    const data = await googlePlacesTextSearchJson(query, apiKey);
    return res.status(200).json(data);
  } catch {
    return res.status(500).json({ error: "Internal Server Error" });
  }
}
