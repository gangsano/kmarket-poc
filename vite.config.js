import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { googlePlacesTextSearchJson } from "./lib/googlePlacesTextSearch.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  return {
    plugins: [
      react(),
      {
        name: "dev-api-get-places",
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (req.method !== "GET" || !req.url?.startsWith("/api/get-places")) {
              next();
              return;
            }
            const url = new URL(req.url, "http://localhost");
            const query = url.searchParams.get("query") ?? "";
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
            if (!query.trim()) {
              sendJson(400, { error: "Missing or empty query parameter" });
              return;
            }

            try {
              const data = await googlePlacesTextSearchJson(query, apiKey);
              sendJson(200, data);
            } catch {
              sendJson(500, { error: "Internal Server Error" });
            }
          });
        },
      },
    ],
  };
});
