// Gemini client — free-tier Google AI Studio API.
// Pure fetch; works in Expo Go and web. No SDK required.
// See README for how to set your free API key in `.env`.

import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import {
  AI_API_KEY,
  AI_BASE_URL,
  AI_MODEL,
  GEMINI_API_KEY,
  GEMINI_MODEL,
  GEMINI_MODEL_ROTATION,
  GEMINI_URL,
} from '../config';

const MAX_DOC_BYTES = 15 * 1024 * 1024; // free-tier request is capped ~20 MB

// Free-tier demo resilience: each Gemini model carries its own daily quota
// (≈20 requests/day, reset ~24h). When a model reports quota exhausted
// (429 RESOURCE_EXHAUSTED) or is deprecated (404), we write it off and rotate
// to the next free model, so the demo keeps answering long after one model's
// pool runs dry. Tune the candidate list in `config.js`.
const EXHAUSTED_MODELS = {}; // model -> { until: timestamp|null } (null = deprecated forever)
let activeModel = GEMINI_MODEL;

const QUOTA_WINDOW_MS = 24 * 60 * 60 * 1000; // daily quota resets ~24h
const THROTTLE_WINDOW_MS = 2 * 60 * 1000; // transient per-minute 429

function isModelExhausted(model) {
  const rec = EXHAUSTED_MODELS[model];
  if (!rec) return false;
  return rec.until === null || rec.until > Date.now();
}
function markModelExhausted(model, windowMs) {
  EXHAUSTED_MODELS[model] = { until: windowMs ? Date.now() + windowMs : null };
}
function exhaustionWindow(message) {
  // Google's per-minute throttle copy mentions slowing down / delay; the daily
  // quota copy mentions "per day" or is just a bare RESOURCE_EXHAUSTED.
  const m = (message || '').toLowerCase();
  if (m.includes('per minute') || m.includes('increase the delay') || m.includes('per 100')) {
    return THROTTLE_WINDOW_MS;
  }
  return QUOTA_WINDOW_MS;
}
function candidateModels() {
  if (AI_BASE_URL) return [AI_MODEL]; // local backend exposes one model
  const all = [GEMINI_MODEL, ...GEMINI_MODEL_ROTATION.filter((m) => m !== GEMINI_MODEL)];
  const fresh = all.filter((m) => !isModelExhausted(m));
  return fresh.length ? fresh : all; // all out of quota -> best-effort re-try chain
}

// Which key + endpoint does this run use? When the user points the app at their
// own OpenAI-compatible server (AI_BASE_URL) it takes over; otherwise we fall
// back to the free Google AI Studio key.
function backendConfig() {
  if (AI_BASE_URL) {
    return {
      kind: 'openai',
      key: AI_API_KEY,
      url: (model) => `${AI_BASE_URL.replace(/\/$/, '')}/chat/completions`,
      model,
    };
  }
  return {
    kind: 'gemini',
    key: GEMINI_API_KEY,
    url: GEMINI_URL,
    model: GEMINI_MODEL,
  };
}

// Translate the Gemini-style parts/contents shape into OpenAI messages.
// Text parts become user/assistant message content; inline images become
// `image_url` data URIs so any vision-capable server can read them.
function toOpenAIMessages(parts, systemInstruction) {
  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  let buffer = '';
  let pendingImage = null;
  const flush = () => {
    if (buffer.trim()) {
      messages.push({ role: messages.length ? 'assistant' : 'user', content: buffer.trim() });
      buffer = '';
    }
  };
  for (const part of parts) {
    if (part.inlineData) {
      flush();
      pendingImage = {
        url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
      };
    } else if (part.text) {
      if (pendingImage) {
        messages.push({
          role: 'user',
          content: [{ type: 'image_url', image_url: pendingImage }, { type: 'text', text: part.text }],
        });
        pendingImage = null;
      } else {
        buffer += part.text;
      }
    }
  }
  flush();
  if (pendingImage) {
    messages.push({ role: 'user', content: [{ type: 'image_url', image_url: pendingImage }] });
  }
  return messages;
}
function rememberActiveModel(model) {
  activeModel = model;
}

// Last model that returned a live answer — handy for the "AI Model" row.
export function getActiveModel() {
  return activeModel;
}

const REQUEST_TIMEOUT_MS = 20000; // fail fast instead of hanging -> offline fallback

// ---------------------------------------------------------------------------
// Core request
// ---------------------------------------------------------------------------

async function callGemini(parts, opts = {}) {
  const { systemInstruction, json = false, temperature = 0.4, signal, onModelRotate } = opts;

  if (!GEMINI_API_KEY) {
    throw Object.assign(new Error('No Gemini API key configured.'), {
      name: 'GeminiError',
      status: 0,
      code: 'NO_KEY',
    });
  }

  const generationConfig = { temperature };
  if (json) {
    generationConfig.responseMimeType = 'application/json';
    generationConfig.responseSchema = SUMMARY_SCHEMA;
  }

  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig,
  };
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  // Start from our preferred, not-yet-exhausted model. On a 429 (daily quota)
  // or 404 (deprecated) we burn the model and advance to the next free-tier
  // candidate. Other errors surface immediately so the offline banner names the
  // real cause.
  const models = candidateModels();
  let lastError;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const timeout = createTimeoutSignal(REQUEST_TIMEOUT_MS, signal);
    let res;
    try {
      res = await fetch(
        `${GEMINI_URL(model)}?key=${encodeURIComponent(GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: timeout.signal,
        }
      );
    } catch (e) {
      const aborted = e?.name === 'AbortError';
      throw Object.assign(
        new Error(
          aborted
            ? 'The AI request timed out — your connection may be slow or blocked.'
            : 'Network error — could not reach the AI service.'
        ),
        { name: 'GeminiError', status: 0, code: aborted ? 'TIMEOUT' : 'NETWORK' }
      );
    } finally {
      timeout.clear();
    }

    if (res.ok) {
      const data = await res.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.map((part) => part.text).join('') || '';
      rememberActiveModel(model);
      return text;
    }

    let message = `AI request failed (${res.status})`;
    let statusCode = null;
    try {
      const data = await res.json();
      if (data?.error?.message) message = data.error.message;
      if (data?.error?.status) statusCode = data.error.status;
    } catch (_) {
      // keep default message
    }
    const err = Object.assign(new Error(message), {
      name: 'GeminiError',
      status: res.status,
      code: statusCode,
    });
    lastError = err;

    const rotatable =
      res.status === 429 || res.status === 404 ||
      (statusCode && ['RESOURCE_EXHAUSTED', 'RATE_LIMITED', 'NOT_FOUND'].includes(statusCode));
    if (!rotatable || i === models.length - 1) {
      throw err;
    }
    // Quota or deprecated: write this model off and advance to the next one,
    // and let the UI show that a swap just happened.
    onModelRotate?.({
      skippedModel: model,
      nextModel: models[i + 1],
      reason: res.status === 404 || statusCode === 'NOT_FOUND' ? 'deprecated' : 'quota',
    });
    markModelExhausted(model, res.status === 404 ? null : exhaustionWindow(message));
  }

  throw lastError;
}

function createTimeoutSignal(ms, externalSignal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  const onAbort = () => controller.abort();
  externalSignal?.addEventListener?.('abort', onAbort, { once: true });
  return {
    signal: controller.signal,
    clear() {
      clearTimeout(timer);
      externalSignal?.removeEventListener?.('abort', onAbort);
    },
  };
}

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------

export function buildChatPrompt(summary) {
  let prompt =
    'You are "Legal AI Assistant", a practical, plain-language legal helper embedded in a mobile app. ' +
    'You answer the user\'s questions about Indian and general legal concepts clearly and simply — ' +
    'what a law, section, notice, FIR, agreement or legal right means, and what risks to watch for in documents. ' +
    'Keep answers concise and structured for short mobile chat bubbles. ' +
    'This is general, educational information and never formal legal advice. ' +
    'If an answer depends on a specific act, jurisdiction, or the exact wording of a contract, say so and ask ' +
    'the user to scan or share that document instead of asserting legal certainty.';

  if (summary && summary.keyPoints?.length) {
    prompt +=
      `\n\nThe user's most recently scanned document is "${summary.fileName}". ` +
      `Key points: ${summary.keyPoints.join(' | ')}` +
      (summary.risks?.length ? `\nNoted risks: ${summary.risks.join(' | ')}` : '') +
      '\nUse this as context when answering follow-ups about that document.';
  }
  return prompt;
}

export async function chatWithGemini(text, summary, opts = {}) {
  const { signal, onModelRotate } = opts;
  return callGemini([{ text }], {
    systemInstruction: buildChatPrompt(summary),
    temperature: 0.4,
    signal,
    onModelRotate,
  });
}

// ---------------------------------------------------------------------------
// Document analysis (image + PDF, via inlineData)
// ---------------------------------------------------------------------------

export const SUMMARIZATION_PROMPT =
  'Act as an expert legal document reviewer for a non-expert user. Read the provided document carefully.\n\n' +
  'Return ONLY valid JSON with exactly these four keys, keeping every bullet short and plain:\n' +
  '{\n' +
  '  "extractedText": ["a few near-verbatim segments of the most important text from the document"],\n' +
  '  "keyPoints": ["3-6 plain-language bullet points summarizing what the document says"],\n' +
  '  "risks": ["2-4 potential risks, one-sided clauses, or obligations that are easy to miss"],\n' +
  '  "clauses": ["2-5 short clause headings or section labels that matter most"]\n' +
  '}\n\n' +
  'Focus on: parties involved, key dates and timelines, money terms (amounts, due dates, penalties), ' +
  'termination and exit rights, dispute resolution, and anything unusual or one-sided. ' +
  'If a section has nothing to report, use an empty array for it.';

const SUMMARY_SCHEMA = {
  type: 'OBJECT',
  properties: {
    keyPoints: { type: 'ARRAY', items: { type: 'STRING' } },
    risks: { type: 'ARRAY', items: { type: 'STRING' } },
    clauses: { type: 'ARRAY', items: { type: 'STRING' } },
    extractedText: { type: 'ARRAY', items: { type: 'STRING' } },
  },
  required: ['keyPoints', 'risks', 'clauses', 'extractedText'],
};

export async function analyzeDocument({ base64, mimeType, signal, onModelRotate }) {
  const raw = await callGemini(
    [{ inlineData: { mimeType, data: base64 } }, { text: SUMMARIZATION_PROMPT }],
    { json: true, temperature: 0.2, signal, onModelRotate }
  );
  return parseSummaryJson(raw);
}

export function parseSummaryJson(raw) {
  let parsed = null;
  if (typeof raw === 'string') {
    const cleaned = extractJson(raw);
    if (cleaned) {
      try {
        parsed = JSON.parse(cleaned);
      } catch (_) {
        parsed = null;
      }
    }
  } else if (raw && typeof raw === 'object') {
    parsed = raw;
  }

  const arrOf = (value) => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);
  return {
    extractedText: arrOf(parsed?.extractedText),
    keyPoints: arrOf(parsed?.keyPoints),
    risks: arrOf(parsed?.risks),
    clauses: arrOf(parsed?.clauses),
  };
}

function extractJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) return text.slice(start, end + 1);
  return text.trim();
}

// ---------------------------------------------------------------------------
// Turn a picked image/PDF asset into Gemini inline data
// ---------------------------------------------------------------------------

export async function prepareInlineAsset(asset) {
  const fileName = asset?.name || 'document';
  const size = asset?.size;

  if (size && size > MAX_DOC_BYTES) {
    throw Object.assign(
      new Error('Document is larger than the ~15 MB free-tier limit. Please upload a smaller file.'),
      { name: 'GeminiError', status: 0, code: 'FILE_TOO_LARGE' }
    );
  }

  const mimeType = asset?.mimeType || mimeFromFileName(fileName);
  if (asset?.base64) {
    return { base64: asset.base64, mimeType };
  }

  const uri = asset?.uri;
  if (!uri) throw new Error('No document selected.');

  if (Platform.OS === 'web') {
    // expo-file-system is unavailable on web — read bytes via the URL directly.
    return { base64: await uriToBase64(uri), mimeType };
  }

  // Native: Android document picker hands out content:// URIs that must be
  // copied to our cache before they can be read as bytes.
  let readUri = uri;
  if (uri.startsWith('content://')) {
    const dest = `${FileSystem.cacheDirectory}legal-${
      Date.now()
    }-${fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    await FileSystem.copyAsync({ from: uri, to: dest });
    readUri = dest;
  }

  const base64 = await FileSystem.readAsStringAsync(readUri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return { base64, mimeType };
}

function mimeFromFileName(name) {
  const ext = (name.split('.').pop() || '').toLowerCase();
  switch (ext) {
    case 'pdf':
      return 'application/pdf';
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'webp':
      return 'image/webp';
    case 'heic':
      return 'image/heic';
    default:
      return 'application/pdf';
  }
}

async function uriToBase64(uri) {
  const res = await fetch(uri);
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

// ---------------------------------------------------------------------------
// Deterministic offline reply (used when no key / network failure)
// ---------------------------------------------------------------------------

export function fallbackChatReply(text, currentSummary, language) {
  const message = (text || '').toLowerCase().trim();

  if (message.includes('summary') && currentSummary) {
    return `Latest scan summary: ${
      currentSummary.keyPoints?.[0] || ''
    } ${currentSummary.keyPoints?.[1] || ''}`.trim();
  }

  if (message.includes('ocr') || message.includes('scan')) {
    return currentSummary
      ? `Your latest OCR scan is ready for ${currentSummary.fileName}. Open the OCR tab to rescan or review the extracted summary.`
      : 'Open the OCR tab to capture a document with the camera, photo library, or PDF picker, then I can help summarize it.';
  }

  if (message.includes('language')) {
    return `The app is currently set to ${language}. You can switch the interface language from the Profile screen.`;
  }

  if (message.includes('history')) {
    return 'Your recent searches are saved in the History tab, and you can clear them anytime from Privacy & Security.';
  }

  if (message.includes('section 14')) {
    return 'Section 14 usually needs the governing act or contract to interpret correctly. Share the document context and I can give a more targeted explanation.';
  }

  if (message.includes('risk')) {
    return currentSummary
      ? `Based on the latest scan, key review risks are: ${(currentSummary.risks || []).join(' ')}`
      : 'I can flag one-sided clauses, payment penalties, and unclear responsibilities once you scan a document.';
  }

  return 'This is an offline demo reply. Add a free Google AI Studio key in the .env file (EXPO_PUBLIC_GEMINI_API_KEY) and restart Expo to get live legal answers.';
}