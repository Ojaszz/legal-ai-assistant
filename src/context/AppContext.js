import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  accentColors,
  documentSummary as defaultDocumentSummary,
  initialMessages,
  searchHistory as defaultHistory,
} from '../data/mockData';
import {
  analyzeDocument,
  chatWithGemini,
  fallbackChatReply,
  prepareInlineAsset,
} from '../services/gemini';
import { KEYS, loadState, saveState } from '../services/storage';
import { t as translate } from '../i18n';

const AppContext = createContext(null);

const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Marathi'];

function cloneMessages(messages) {
  return messages.map((message) => ({ ...message }));
}

function cloneHistory(history) {
  return history.map((item) => ({ ...item }));
}

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatDate(date = new Date()) {
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatFileSize(bytes) {
  if (!bytes) {
    return 'Demo scan';
  }

  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function buildDemoSummary(asset) {
  const extractedText = [
    `Document source: ${asset?.sourceLabel || 'camera capture'}.`,
    `File reference: ${asset?.name || 'Captured_Document.jpg'}.`,
    'Demo OCR extracted the apparent title, party names, and payment related language from the selected document.',
    'This flow is ready for a real OCR provider later, while keeping the app usable for demo and layout testing today.',
  ];
  const fileName = asset?.name || 'Captured_Document.jpg';

  return {
    fileName,
    meta: `${formatDate()} • ${formatFileSize(asset?.size)}`,
    sourceLabel: asset?.sourceLabel || 'Live camera scan',
    extractedText,
    keyPoints: [
      'The document appears to capture identifying details, obligations, and a payment timeline.',
      'Important names, dates, and financial terms were grouped for quick review.',
      'A structured summary is available immediately after scanning for a fast legal first pass.',
    ],
    risks: [
      'The current OCR pipeline is a demo parser and should be replaced with a production OCR backend before launch.',
      'Dates and clause wording should be manually reviewed against the original document for legal accuracy.',
      'Any handwritten or low-light capture may reduce extraction quality.',
    ],
    clauses: [
      'Party Details & Identification',
      'Payment / Consideration Terms',
      'Review Notes & Follow-up Questions',
    ],
  };
}

const START_SUMMARY = {
  ...defaultDocumentSummary,
  extractedText: [
    'This starter summary is shown before the first live scan.',
    'Use the OCR tab to capture a fresh image or upload a PDF for a generated AI summary.',
  ],
  sourceLabel: 'Starter demo file',
};

export function AppProvider({ children }) {
  // ---- UI / functional state -------------------------------------------------
  const [messages, setMessages] = useState(() => cloneMessages(initialMessages));
  const [history, setHistory] = useState(() => cloneHistory(defaultHistory));
  const [currentDocumentSummary, setCurrentDocumentSummary] = useState(START_SUMMARY);
  const [pendingOcrAsset, setPendingOcrAsset] = useState(null);
  const [activeSummary, setActiveSummary] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState(null);
  const [chatNotice, setChatNotice] = useState(null); // e.g. "daily limit hit — switched model"

  // ---- Profile + preferences -------------------------------------------------
  const [profileName, setProfileName] = useState('Ojas');
  const [email, setEmail] = useState('ojas@legalai.app');
  const [language, setLanguage] = useState('English');
  const [selectedTheme, setSelectedTheme] = useState('cyber');
  const [accent, setAccent] = useState(accentColors[0]);
  const [fontSize, setFontSize] = useState('Medium');

  // ---- Session (local demo auth) ---------------------------------------------
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [lastEmail, setLastEmail] = useState('');
  const [lastSession, setLastSession] = useState('');

  // ---- Privacy & security -----------------------------------------------------
  const [privacy, setPrivacy] = useState({
    twoFA: false,
    cameraAllowed: true,
    storageAllowed: true,
    storedPassword: '',
  });

  const [hydrated, setHydrated] = useState(false);

  // ---- Hydration: load persisted slices once, in one batch --------------------
  useEffect(() => {
    let cancelled = false;
    loadState().then((stored) => {
      if (cancelled) return;

      if (stored.messages) setMessages(stored.messages);
      if (stored.history) setHistory(stored.history);
      if (stored.currentSummary) setCurrentDocumentSummary(stored.currentSummary);
      if (stored.profile) setProfileName(stored.profile.profileName ?? 'Ojas');
      if (stored.profile) setEmail(stored.profile.email ?? 'ojas@legalai.app');
      if (stored.theme) {
        if (stored.theme.language) setLanguage(stored.theme.language);
        if (stored.theme.selectedTheme) setSelectedTheme(stored.theme.selectedTheme);
        if (stored.theme.accent) setAccent(stored.theme.accent);
        if (stored.theme.fontSize) setFontSize(stored.theme.fontSize);
      }
      if (stored.privacy) setPrivacy((prev) => ({ ...prev, ...stored.privacy }));
      if (stored.session) {
        setIsLoggedIn(!!stored.session.isLoggedIn);
        setRememberMe(stored.session.rememberMe !== false);
        setLastEmail(stored.session.lastEmail || '');
        setLastSession(stored.session.lastSession || '');
      }

      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // ---- Persistence (each slice, only after hydration) -------------------------
  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.messages, messages);
  }, [hydrated, messages]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.history, history);
  }, [hydrated, history]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.currentSummary, currentDocumentSummary);
  }, [hydrated, currentDocumentSummary]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.profile, { profileName, email });
  }, [hydrated, profileName, email]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.theme, { language, selectedTheme, accent, fontSize });
  }, [hydrated, language, selectedTheme, accent, fontSize]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.privacy, privacy);
  }, [hydrated, privacy]);

  useEffect(() => {
    if (!hydrated) return;
    saveState(KEYS.session, { isLoggedIn, rememberMe, lastEmail, lastSession });
  }, [hydrated, isLoggedIn, rememberMe, lastEmail, lastSession]);

  // ---- Helpers ----------------------------------------------------------------

  const addHistoryEntry = (query, options = {}) => {
    const { kind = 'chat', summary = null } = options;
    const trimmedQuery = query?.trim();
    if (!trimmedQuery) {
      return;
    }

    setHistory((prev) => [
      {
        id: `h-${Date.now()}`,
        query: trimmedQuery,
        date: formatDate(),
        kind,
        summary,
      },
      ...prev,
    ]);
  };

  const sendChatMessage = async (text, options = {}) => {
    const { skipUserAppend = false } = options;
    const trimmedText = text?.trim();
    if (!trimmedText) {
      return;
    }

    if (!skipUserAppend) {
      setMessages((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, sender: 'user', text: trimmedText, time: formatTime() },
      ]);
      addHistoryEntry(trimmedText, { kind: 'chat' });
    }

    setIsTyping(true);
    setChatError(null);
    setChatNotice(null);

    try {
      const reply = await chatWithGemini(trimmedText, currentDocumentSummary, {
        onModelRotate: ({ skippedModel, nextModel, reason }) => {
          setChatNotice(
            reason === 'deprecated'
              ? translate(language, 'chat.switchedDeprecated', {
                  skippedModel,
                  nextModel,
                })
              : translate(language, 'chat.switchedModel', { skippedModel, nextModel })
          );
        },
      });
      setMessages((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, sender: 'bot', text: reply, time: formatTime() },
      ]);
    } catch (err) {
      // Keep the offline fallback reply always, but name the real cause so the
      // banner does not blame a missing key for unrelated failures.
      const status = err?.status;
      let message;
      if (status === 429) {
        message = translate(language, 'err.rateLimit');
      } else if (err?.code === 'NO_KEY') {
        message = translate(language, 'err.noKey');
      } else if (err?.code === 'TIMEOUT') {
        message = translate(language, 'err.timeout');
      } else if (status === 404) {
        message = translate(language, 'err.model404');
      } else if (status) {
        message = translate(language, 'err.status', { status });
      } else {
        message = translate(language, 'err.network');
      }
      setChatError(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          sender: 'bot',
          text: fallbackChatReply(trimmedText, currentDocumentSummary, language),
          time: formatTime(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChatHistory = () => setMessages(cloneMessages(initialMessages));
  const clearSearchHistory = () => setHistory([]);

  // ---- Real OCR flow ------------------------------------------------------------
  const analyzePendingDocument = async (onPhase) => {
    const asset = pendingOcrAsset;
    if (!asset) {
      throw new Error('No document to analyze.');
    }

    try {
      onPhase?.('read');
      const { base64, mimeType } = await prepareInlineAsset(asset);
      onPhase?.('extract');
      const parsed = await analyzeDocument({ base64, mimeType });
      onPhase?.('summarize');

      const summary = {
        fileName: asset.name || 'Captured_Document.jpg',
        meta: `${formatDate()} • ${formatFileSize(asset.size)}`,
        sourceLabel:
          asset.sourceLabel || (mimeType === 'application/pdf' ? 'PDF document import' : 'Photo / camera scan'),
        ...parsed,
      };

      if (
        summary.keyPoints.length === 0 &&
        summary.risks.length === 0 &&
        summary.clauses.length === 0 &&
        summary.extractedText.length === 0
      ) {
        summary.keyPoints = [
          'The AI could not read this document clearly. Try a sharper photo or a clean PDF copy.',
        ];
      }

      setCurrentDocumentSummary(summary);
      setActiveSummary(null);
      addHistoryEntry(`OCR scan: ${summary.fileName}`, { kind: 'ocr', summary });
      setPendingOcrAsset(null);
      return summary;
    } catch (err) {
      // Only a missing key falls back to the demo summary. Real errors
      // (rate limit, network, too-large file) surface to the scanning screen.
      if (err?.code === 'NO_KEY') {
        const summary = {
          ...buildDemoSummary(asset),
          sourceLabel: 'Offline demo (no API key set)',
        };
        setCurrentDocumentSummary(summary);
        setActiveSummary(null);
        addHistoryEntry(`OCR scan: ${summary.fileName}`, { kind: 'ocr', summary });
        setPendingOcrAsset(null);
        return summary;
      }
      throw err;
    }
  };

  // ---- Chat / summary helpers -----------------------------------------------------
  const importSummaryToChat = (summary) => {
    if (!summary) return;
    const keyPoints = (summary.keyPoints || []).map((p) => `• ${p}`).join('\n');
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: 'bot',
        text: `I've attached the summary of ${summary.fileName}. Ask me to explain any part of it.\n\n${keyPoints}`,
        time: formatTime(),
      },
    ]);
  };

  // ---- Profile / session ----------------------------------------------------------
  const updateProfile = (name, emailInput) => {
    if (name && name.trim()) setProfileName(name.trim());
    if (emailInput && emailInput.trim()) setEmail(emailInput.trim());
  };

  const login = (emailInput, password, remember = true) => {
    setLastEmail(emailInput || '');
    setRememberMe(remember);
    setLastSession(new Date().toISOString());
    setIsLoggedIn(true);
  };

  const logout = () => {
    setIsLoggedIn(false);
    setActiveSummary(null);
  };

  // ---- Privacy & security ----------------------------------------------------------
  const setPrivacySetting = (key, value) =>
    setPrivacy((prev) => ({ ...prev, [key]: value }));

  const changePassword = (current, next) => {
    const existing = privacy.storedPassword;
    if (existing && current !== existing) {
      return { error: 'Current password is incorrect.' };
    }
    if (!next || next.length < 6) {
      return { error: 'New password must be at least 6 characters.' };
    }
    setPrivacySetting('storedPassword', next);
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        // functional
        messages,
        history,
        currentDocumentSummary,
        activeSummary,
        pendingOcrAsset,
        isTyping,
        chatError,
        chatNotice,
        hydrated,
        // profile + preferences
        profileName,
        email,
        language,
        languageOptions: LANGUAGE_OPTIONS,
        selectedTheme,
        accent,
        fontSize,
        // session
        isLoggedIn,
        lastEmail,
        // privacy
        privacy,
        // actions
        sendChatMessage,
        clearChatHistory,
        clearSearchHistory,
        analyzePendingDocument,
        importSummaryToChat,
        setActiveSummary,
        addHistoryEntry,
        setHistory,
        setPendingOcrAsset,
        updateProfile,
        login,
        logout,
        setPrivacySetting,
        changePassword,
        setLanguage,
        setSelectedTheme,
        setAccent,
        setFontSize,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error('useAppContext must be used inside AppProvider');
  }

  return context;
}