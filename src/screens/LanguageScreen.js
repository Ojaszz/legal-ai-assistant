import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import ScreenHeader from '../components/ScreenHeader';
import { LANGUAGES, useI18n } from '../i18n';

export default function LanguageScreen() {
  const insets = useSafeAreaInsets();
  const { setLanguage, language } = useAppContext();
  const { t } = useI18n(language);
  const styles = useThemedStyles(makeStyles);

  const previewKeys = ['home.welcome', 'chat.title', 'home.feature.scan'];

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 16 }}>
        <ScreenHeader title={t('lang.title')} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: insets.bottom + 28 }}>
        <Text style={styles.label}>{t('lang.title')}</Text>
        <Text style={styles.subLabel}>English • हिन्दी • मराठी</Text>

        {LANGUAGES.map((lang) => {
          const active = lang.id === language;
          return (
            <TouchableOpacity
              key={lang.id}
              style={[styles.card, active && styles.cardActive]}
              onPress={() => setLanguage(lang.id)}
              activeOpacity={0.8}
            >
              <View style={[styles.flagWrap, active && styles.flagWrapActive]}>
                <Ionicons
                  name={lang.id === 'English' ? 'globe-outline' : 'language-outline'}
                  size={20}
                  color={active ? styles.colors.white : styles.colors.primary}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.langName}>
                  {lang.native} {lang.id !== 'English' && <Text style={styles.langId}> • {lang.id}</Text>}
                </Text>
                <Text style={styles.langTagline}>{lang.tagline}</Text>
              </View>

              {active && (
                <View style={styles.checkWrap}>
                  <Ionicons name="checkmark" size={16} color={styles.colors.white} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        <View style={styles.previewCard}>
          <Text style={styles.previewLabel}>{t('lang.preview')}</Text>
          {previewKeys.map((key) => (
            <Text key={key} style={styles.previewLine}>
              {t(key, { name: 'Ojas' })}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    label: {
      color: colors.textSecondary,
      fontSize: 12.5 * fontScale,
      fontWeight: '700',
      marginTop: 6,
      marginBottom: 4,
      textTransform: 'uppercase',
    },
    subLabel: { color: colors.textMuted, fontSize: 12 * fontScale, marginBottom: 16 },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
    },
    cardActive: { borderColor: colors.primary },
    flagWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    flagWrapActive: { backgroundColor: colors.primary },
    langName: { color: colors.textPrimary, fontWeight: '700', fontSize: 15 * fontScale },
    langId: { color: colors.textSecondary, fontWeight: '600' },
    langTagline: { color: colors.textSecondary, fontSize: 12 * fontScale, marginTop: 3 },
    checkWrap: {
      width: 26,
      height: 26,
      borderRadius: 13,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    previewCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      padding: 14,
      marginTop: 6,
    },
    previewLabel: {
      color: colors.primary,
      fontSize: 11.5 * fontScale,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: 10,
    },
    previewLine: {
      color: colors.textSecondary,
      fontSize: 13 * fontScale,
      marginBottom: 8,
      lineHeight: 18,
    },
  });