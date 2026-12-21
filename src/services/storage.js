// On-device persistence via AsyncStorage. Wrappers are fire-and-forget:
// storage failures must never crash the app.

import AsyncStorage from '@react-native-async-storage/async-storage';

export const KEYS = {
  messages: '@legalai:messages',
  history: '@legalai:history',
  currentSummary: '@legalai:currentSummary',
  profile: '@legalai:profile',
  theme: '@legalai:theme',
  privacy: '@legalai:privacy',
  session: '@legalai:session',
};

export function safeParse(json) {
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

export async function loadState() {
  const [messages, history, currentSummary, profile, theme, privacy, session] =
    await Promise.all([
      AsyncStorage.getItem(KEYS.messages),
      AsyncStorage.getItem(KEYS.history),
      AsyncStorage.getItem(KEYS.currentSummary),
      AsyncStorage.getItem(KEYS.profile),
      AsyncStorage.getItem(KEYS.theme),
      AsyncStorage.getItem(KEYS.privacy),
      AsyncStorage.getItem(KEYS.session),
    ]);

  return {
    messages: safeParse(messages),
    history: safeParse(history),
    currentSummary: safeParse(currentSummary),
    profile: safeParse(profile),
    theme: safeParse(theme),
    privacy: safeParse(privacy),
    session: safeParse(session),
  };
}

export function saveState(key, value) {
  if (value === undefined) return Promise.resolve();
  let json;
  try {
    json = JSON.stringify(value);
  } catch (e) {
    return Promise.resolve();
  }
  if (json === undefined) return Promise.resolve();
  return AsyncStorage.setItem(key, json).catch(() => {});
}

export function clearKeys(keys) {
  if (!keys || !keys.length) return Promise.resolve();
  return AsyncStorage.multiRemove(keys).catch(() => {});
}