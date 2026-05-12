const SEARCH_TEXT_URL = "https://places.googleapis.com/v1/places:searchText";

/** Field mask: only request fields the app uses. */
const FIELD_MASK = "places.id,places.displayName,places.formattedAddress";

/** Defaults aligned with prior App search (Vietnam bbox, Vietnamese UI copy). */
export const DEFAULT_TEXT_SEARCH_BODY = {
  maxResultCount: 20,
  languageCode: "ko",
  locationRestriction: {
    rectangle: {
      low: { latitude: 8.18, longitude: 102.14 },
      high: { latitude: 23.39, longitude: 109.46 },
    },
  },
};

/**
 * Places API (New) v1 — Text Search.
 * @see https://developers.google.com/maps/documentation/places/web-service/text-search
 * @param {string} textQuery
 * @param {string} apiKey
 * @param {Record<string, unknown>} [bodyOverrides] Merged over DEFAULT_TEXT_SEARCH_BODY (e.g. rankPreference).
 */
export async function googlePlacesTextSearchV1(textQuery, apiKey, bodyOverrides = {}) {
  const body = {
    textQuery: textQuery.trim(),
    ...DEFAULT_TEXT_SEARCH_BODY,
    ...bodyOverrides,
  };

  const response = await fetch(SEARCH_TEXT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg =
      (typeof data?.error?.message === "string" && data.error.message) ||
      (typeof data?.error?.status === "string" && data.error.status) ||
      `Places search failed (${response.status})`;
    throw new Error(msg);
  }
  return data;
}

/** Map v1 `places[]` item to the shape SearchScreen already expects. */
export function mapV1PlaceToPrediction(place) {
  const dn = place?.displayName;
  const displayName = typeof dn === "string" ? dn : (dn?.text ?? "");
  return {
    id: place?.id ?? "",
    displayName,
    formattedAddress: place?.formattedAddress ?? "",
  };
}
