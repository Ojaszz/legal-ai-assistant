// Central app configuration.
// Values are inlined from a `.env` file by the Expo CLI at bundle time
// (only EXPO_PUBLIC_* variables are exposed). See `.env.example`.

export const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY || '';
export const GEMINI_MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-3.6-flash';

// Free-tier models each carry their own daily quota (≈20 requests/day, reset
// ~24h). When one is exhausted (429 RESOURCE_EXHAUSTED) the client auto-rotates
// to the next so a demo keeps running past a single model's limit. All are
// stable, multimodal, text+image+PDF-capable. Edit as availability changes
// (https://ai.google.dev/gemini-api/docs/models).
export const GEMINI_MODEL_ROTATION = [
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
];

export const HAS_GEMINI_KEY = GEMINI_API_KEY.length > 0;

// Gemini REST generateContent endpoint (v1beta).
export const GEMINI_URL = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

// Optional OpenAI-compatible backend (LM Studio, Ollama, LocalAI, or a free-tier
// aggregator like the one shown in your model list). When EXPO_PUBLIC_AI_BASE_URL
// is set, the client speaks the OpenAI chat/completions format instead of
// Gemini's generateContent, so the app can run on your own server — which also
// keeps document text on your machine instead of Google's cloud. The same model
// rotation, OCR, and offline fallbacks keep working. See `.env.example`.
export const AI_BASE_URL = process.env.EXPO_PUBLIC_AI_BASE_URL || '';
export const AI_API_KEY = process.env.EXPO_PUBLIC_AI_API_KEY || '';
export const AI_MODEL = process.env.EXPO_PUBLIC_AI_MODEL || GEMINI_MODEL;