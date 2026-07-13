const { getRotationCandidates } = require("./modelRegistry");

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

const SYSTEM_PROMPT = `You are an expert software debugging assistant. When given an error message or stack trace, you analyze it and respond ONLY with a valid JSON object (no markdown, no backticks, no extra text).

The JSON must follow this exact structure:
{
  "errorType": "string - the category/type of error (e.g., TypeError, SyntaxError, Runtime Error)",
  "language": "string - detected programming language or runtime (e.g., JavaScript, Python, Java, Unknown)",
  "severity": "string - one of: low, medium, high, critical",
  "summary": "string - one clear sentence explaining what went wrong",
  "explanation": "string - 2-4 sentences in plain English explaining WHY this error happens",
  "rootCause": "string - the most likely specific cause in this instance",
  "solution": {
    "steps": ["array of 2-5 actionable fix steps as strings"],
    "codeExample": "string - a short corrected code snippet if applicable, otherwise empty string"
  },
  "prevention": "string - one sentence tip on how to avoid this in the future",
  "relatedConcepts": ["array of 2-4 short concept strings"],
  "difficulty": "string - one of: beginner, intermediate, advanced"
}

Return ONLY the JSON object. No markdown, no backticks, no extra text.`;

// Models that require system prompt injected into user message
const NO_SYSTEM_PROMPT_MODELS = ["gemma"];

// Track which models are rate-limited and when they can be retried
// { modelName: timestamp_ms_when_ok_to_retry }
const rateLimitedUntil = {};
const RATE_LIMIT_COOLDOWN_MS = 60 * 1000; // retry after 60 seconds

// Rotation list is now discovered live from OpenRouter's catalog instead of
// hardcoded — see modelRegistry.js. Cached 30 min internally, so this is
// cheap to call per-request.
async function getModelRotation() {
  return getRotationCandidates(process.env.OPENROUTER_API_KEY, { max: 8 });
}

function getAvailableModel(rotation) {
  const envModel = process.env.OPENROUTER_MODEL?.trim();
  const now = Date.now();

  const ordered = envModel
    ? [envModel, ...rotation.filter((m) => m !== envModel)]
    : rotation;

  for (const model of ordered) {
    const blockedUntil = rateLimitedUntil[model] || 0;
    if (now >= blockedUntil) return model;
  }

  // All models rate-limited — find the one with the soonest retry
  const soonest = ordered.reduce((best, m) =>
    (rateLimitedUntil[m] || 0) < (rateLimitedUntil[best] || 0) ? m : best
  );
  return soonest;
}

function markRateLimited(model) {
  rateLimitedUntil[model] = Date.now() + RATE_LIMIT_COOLDOWN_MS;
  console.warn(`[rotate] Model ${model} rate-limited. Cooling down 60s.`);
}

function needsSystemInjected(model) {
  return NO_SYSTEM_PROMPT_MODELS.some((kw) => model.includes(kw));
}

function buildMessages(model, userContent) {
  if (needsSystemInjected(model)) {
    return [{ role: "user", content: SYSTEM_PROMPT + "\n\n---\n\n" + userContent }];
  }
  return [
    { role: "system", content: SYSTEM_PROMPT },
    { role: "user", content: userContent },
  ];
}

async function callOpenRouter(model, userContent) {
  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + process.env.OPENROUTER_API_KEY,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.FRONTEND_URL || "http://localhost:5173",
      "X-Title": "DebugAI",
    },
    body: JSON.stringify({
      model,
      max_tokens: 1200,
      temperature: 0.1,
      messages: buildMessages(model, userContent),
    }),
  });
  return response;
}

exports.explainError = async (req, res) => {
  try {
    const { errorMessage, context, language } = req.body;

    if (!errorMessage || typeof errorMessage !== "string") {
      return res.status(400).json({ error: "errorMessage is required and must be a string." });
    }

    const trimmed = errorMessage.trim();
    if (trimmed.length < 5) {
      return res.status(400).json({ error: "Error message is too short." });
    }
    if (trimmed.length > 4000) {
      return res.status(400).json({ error: "Error message too long. Limit to 4000 characters." });
    }

    const userContent = [
      "Error:\n" + trimmed,
      context ? "Context: " + context.slice(0, 300) : "",
      language ? "Language: " + language : "",
    ].filter(Boolean).join("\n");

    // Fetch the live rotation list (cached 30 min under the hood, so this
    // is cheap). Replaces the old hardcoded MODEL_ROTATION array.
    const rotation = await getModelRotation();

    // Try each model in rotation until one succeeds
    const tried = new Set();
    let lastError = "All models are currently rate-limited. Please wait 1 minute and try again.";

    for (let attempt = 0; attempt < rotation.length + 1; attempt++) {
      const model = getAvailableModel(rotation);
      if (tried.has(model)) break;
      tried.add(model);

      console.log(`[explain] Trying model: ${model} (attempt ${attempt + 1})`);

      const response = await callOpenRouter(model, userContent);

      if (response.ok) {
        const data = await response.json();
        const rawText = data.choices?.[0]?.message?.content || "";

        if (!rawText) {
          lastError = "AI returned empty response.";
          continue;
        }

        let parsed;
        try {
          const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/, "").trim();
          parsed = JSON.parse(cleaned);
        } catch {
          console.error(`[parse] Failed for model ${model}. Raw:\n`, rawText.slice(0, 200));
          lastError = "AI returned unexpected format.";
          continue;
        }

        console.log(`[explain] ✅ Success with model: ${model}`);
        return res.json({ success: true, data: parsed, model });
      }

      // Handle errors
      let errBody = {};
      try { errBody = await response.json(); } catch {}
      console.error(`[OpenRouter ${response.status}] model=${model}`, errBody?.error?.message || "");

      if (response.status === 429 || response.status === 400 &&
          errBody?.error?.metadata?.raw?.includes("rate")) {
        markRateLimited(model);
        lastError = `Model ${model} rate-limited, trying next...`;
        continue;
      }
      if (response.status === 404) {
        // Model no longer exists / no longer free — mark it so we skip it
        // for the rest of this cooldown window rather than retrying blind.
        markRateLimited(model);
        lastError = `Model ${model} unavailable, trying next...`;
        continue;
      }
      if (response.status === 400) {
        const reason = errBody?.error?.metadata?.raw || errBody?.error?.message || "";
        if (reason.includes("Developer instruction") || reason.includes("system")) {
          markRateLimited(model); // skip this model this session
          continue;
        }
        lastError = `Bad request: ${errBody?.error?.message || response.statusText}`;
        break;
      }
      if (response.status === 401) {
        return res.status(500).json({ error: "OpenRouter API key is invalid. Check your .env file." });
      }
      if (response.status === 402) {
        return res.status(500).json({ error: "OpenRouter account has insufficient credits." });
      }

      lastError = `Model ${model} returned error ${response.status}`;
      markRateLimited(model);
    }

    return res.status(429).json({ error: lastError });
  } catch (err) {
    console.error("explainError error:", err);
    return res.status(500).json({ error: "Failed to analyze error. Please try again." });
  }
};