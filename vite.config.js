import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { googlePlacesTextSearchV1 } from "./lib/googlePlacesTextSearch.js";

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

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      {
        name: "dev-api-get-places",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (!req.url?.startsWith("/api/get-places")) {
              next();
              return;
            }
            if (req.method !== "POST") {
              res.statusCode = 405;
              res.setHeader("Allow", "POST");
              res.setHeader("Content-Type", "application/json; charset=utf-8");
              res.end(JSON.stringify({ error: "Method Not Allowed" }));
              return;
            }

            const apiKey = env.GOOGLE_PLACES_API_KEY ?? process.env.GOOGLE_PLACES_API_KEY ?? "";

            const sendJson = (status, body) => {
              res.statusCode = status;
              res.setHeader("Content-Type", "application/json; charset=utf-8");
              res.end(JSON.stringify(body));
            };

            if (!apiKey) {
              sendJson(500, { error: "Server misconfiguration: missing GOOGLE_PLACES_API_KEY" });
              return;
            }

            let body;
            try {
              body = await readJsonBody(req);
            } catch {
              sendJson(400, { error: "Invalid JSON body" });
              return;
            }

            const textQuery = typeof body.textQuery === "string" ? body.textQuery : "";
            if (!textQuery.trim()) {
              sendJson(400, { error: "Missing or empty textQuery" });
              return;
            }

            const { textQuery: _t, ...overrides } = body;

            try {
              const data = await googlePlacesTextSearchV1(textQuery, apiKey, overrides);
              sendJson(200, data);
            } catch (e) {
              const message = e instanceof Error ? e.message : "Internal Server Error";
              sendJson(502, { error: message });
            }
          });
        },
      },
    ],
  };
});
