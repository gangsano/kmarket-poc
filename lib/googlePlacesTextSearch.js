/** Classic Places Text Search (JSON). Used by Vercel `api/get-places` and Vite dev middleware. */
export async function googlePlacesTextSearchJson(query, apiKey) {
  const url = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
  url.searchParams.set("query", query);
  url.searchParams.set("key", apiKey);
  const response = await fetch(url);
  return response.json();
}
