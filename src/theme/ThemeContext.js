// Dynamic theme: takes the chosen theme / accent / font-size from AppContext
// and derives a palette + gradient + font scale. The default "Cyber" theme
// reproduces the original static palette exactly.

import React, { createContext, useContext, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { colors as baseColors, gradients as baseGradients } from './colors';
import { themeOptions } from '../data/mockData';

const FONT_SCALES = { 'A-': 0.92, Medium: 1.0, 'A+': 1.1 };

export function buildTheme(selectedTheme = 'cyber', accent = '#6366f1', fontSize = 'Medium') {
  const theme = themeOptions.find((t) => t.id === selectedTheme) || themeOptions[0];
  const [start, end] = theme.colors;
  const isCore = theme.id === 'cyber';

  const primary = isCore ? baseColors.primary : accent;
  const overlay = isCore ? baseColors.overlay : hexToRgba(accent, 0.12);
  const button = isCore ? baseGradients.button : [darken(start, 0.22), darken(end, 0.35)];
  const scanFrame = [end, primary];

  return {
    colors: {
      ...baseColors,
      primary,
      overlay,
      primaryStart: start,
      primaryEnd: end,
    },
    gradients: {
      primary: [start, end],
      button,
      scanFrame,
    },
    fontScale: FONT_SCALES[fontSize] || 1,
    themeName: theme.name,
  };
}

function hexToRgba(hex, alpha) {
  const num = parseInt(hex.replace('#', ''), 16);
  if (Number.isNaN(num)) return `rgba(124, 92, 252, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function darken(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  if (Number.isNaN(num)) return hex;
  const r = Math.max(0, Math.floor(((num >> 16) & 255) * (1 - amount)));
  const g = Math.max(0, Math.floor(((num >> 8) & 255) * (1 - amount)));
  const b = Math.max(0, Math.floor((num & 255) * (1 - amount)));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const { selectedTheme, accent, fontSize } = useAppContext();
  const theme = useMemo(
    () => buildTheme(selectedTheme, accent, fontSize),
    [selectedTheme, accent, fontSize]
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return theme;
}

export function useThemedStyles(makeStyles) {
  const theme = useTheme();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const styles = useMemo(() => makeStyles(theme), [theme]);
  // Expose the palette alongside the style keys so callers can do both
  // `styles.screen` (aspect) and `styles.colors.primary` (palette).
  return { ...styles, colors: theme.colors, gradients: theme.gradients, fontScale: theme.fontScale };
}