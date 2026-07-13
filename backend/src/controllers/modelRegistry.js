// modelRegistry.js — CommonJS version for DebugAI backend
//
// Hardcoded free model slugs go stale constantly — OpenRouter adds, removes,
// and deprecates free models without notice. Instead of maintaining a static
// list by hand, this queries OpenRouter's live catalog (GET /api/v1/models)
// and filters to whatever's currently free. Cached 30 min to avoid
// re-fetching on every request.

let cache = { models: [], fetchedAt: 0 };
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

// Last-resort fallback only used if the catalog fetch itself fails
// (network issue, OpenRouter outage) — never overrides a successful live fetch.
const EMERGENCY_FALLBACK = ["openrouter/free"];

async function getFreeTextModels(apiKey, { forceRefresh = false } = {}) {
  const isFresh = Date.now() - cache.fetchedAt < CACHE_TTL_MS;
  if (!forceRefresh && isFresh && cache.models.length > 0) return cache.models;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/models", {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    const data = await response.json();
    const allModels = data?.data ?? [];

    const freeModels = allModels
      .filter((m) => {
        const isFree =
          m.id?.endsWith(":free") ||
          (m.pricing?.prompt === "0" && m.pricing?.completion === "0");
        return isFree;
      })
      .sort((a, b) => (b.context_length ?? 0) - (a.context_length ?? 0))
      .map((m) => m.id);

    if (freeModels.length > 0) {
      cache = { models: freeModels, fetchedAt: Date.now() };
      console.log(`[modelRegistry] Refreshed: ${freeModels.length} free models found`);
    } else {
      console.warn("[modelRegistry] Catalog returned 0 free models — keeping previous cache if any");
    }
  } catch (err) {
    console.error("[modelRegistry] Failed to fetch catalog:", err.message);
  }

  return cache.models.length > 0 ? cache.models : EMERGENCY_FALLBACK;
}

async function getRotationCandidates(apiKey, { max = 8 } = {}) {
  const models = await getFreeTextModels(apiKey);
  return models.slice(0, max);
}

module.exports = { getFreeTextModels, getRotationCandidates };