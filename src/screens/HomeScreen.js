import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import FeatureCard from '../components/FeatureCard';

export default function HomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { profileName, language, sendChatMessage, currentDocumentSummary } = useAppContext();
  const { t } = useI18n(language);
  const styles = useThemedStyles(makeStyles);
  const [query, setQuery] = useState('');

  const submitSearch = () => {
    if (!query.trim()) {
      return;
    }

    sendChatMessage(query);
    setQuery('');
    navigation.navigate('Chat');
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 36 }}>
        <View style={styles.topRow}>
          <TouchableOpacity onPress={() => Alert.alert('Demo Menu', 'Navigation drawer and notifications can be connected next.')}>
            <Ionicons name="menu-outline" size={26} color={styles.colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Alert.alert('Notifications', 'No new alerts in demo mode.')}>
            <Ionicons name="notifications-outline" size={22} color={styles.colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.welcome}>{t('home.welcome', { name: profileName })}</Text>
        <Text style={styles.subWelcome}>{t('home.subtitle')}</Text>

        <View style={styles.searchWrap}>
          <TouchableOpacity onPress={submitSearch}>
            <Ionicons name="search-outline" size={18} color={styles.colors.textMuted} />
          </TouchableOpacity>
          <TextInput
            placeholder={t('home.searchPlaceholder')}
            placeholderTextColor={styles.colors.textMuted}
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={submitSearch}
          />
        </View>

        <View style={styles.scanSummaryCard}>
          <Text style={styles.scanSummaryLabel}>{t('home.latestOcr')}</Text>
          <Text style={styles.scanSummaryTitle}>{currentDocumentSummary.fileName}</Text>
          <Text style={styles.scanSummaryText}>{currentDocumentSummary.keyPoints[0]}</Text>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <FeatureCard
              icon="chatbubble-ellipses-outline"
              iconColor={styles.colors.accentBlue}
              title={t('home.feature.chat')}
              subtitle={t('home.feature.chatSub')}
              onPress={() => navigation.navigate('Chat')}
              style={{ marginRight: 10 }}
            />
            <FeatureCard
              icon="scan-outline"
              iconColor={styles.colors.accentCyan}
              title={t('home.feature.scan')}
              subtitle={t('home.feature.scanSub')}
              onPress={() => navigation.navigate('OCR')}
            />
          </View>
          <View style={[styles.gridRow, { marginTop: 12 }]}>
            <FeatureCard
              icon="sparkles-outline"
              iconColor={styles.colors.accentPink}
              title={t('home.feature.summarize')}
              subtitle={t('home.feature.summarizeSub')}
              onPress={() => navigation.navigate('OCR')}
              style={{ marginRight: 10 }}
            />
            <FeatureCard
              icon="time-outline"
              iconColor={styles.colors.accentOrange}
              title={t('home.feature.history')}
              subtitle={t('home.feature.historySub')}
              onPress={() => navigation.navigate('History')}
            />
          </View>
        </View>

        <TouchableOpacity style={styles.profileRow} onPress={() => navigation.navigate('Profile')}>
          <View style={styles.profileIconWrap}>
            <Ionicons name="person-outline" size={20} color={styles.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.profileTitle}>{t('home.profile')}</Text>
            <Text style={styles.profileSubtitle}>{t('home.profileSub')}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={styles.colors.textMuted} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
    welcome: { color: colors.textPrimary, fontSize: 22 * fontScale, fontWeight: '800' },
    subWelcome: { color: colors.textSecondary, fontSize: 13 * fontScale, marginTop: 4, marginBottom: 18 },
    searchWrap: {
      flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
      borderRadius: 12, borderWidth: 1, borderColor: colors.cardBorder,
      paddingHorizontal: 14, height: 48, marginBottom: 20,
    },
    searchInput: { flex: 1, color: colors.textPrimary, marginLeft: 10, fontSize: 13.5 * fontScale },
    scanSummaryCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 16,
      marginBottom: 20,
    },
    scanSummaryLabel: { color: colors.primary, fontSize: 12 * fontScale, fontWeight: '700', textTransform: 'uppercase', marginBottom: 6 },
    scanSummaryTitle: { color: colors.textPrimary, fontSize: 16 * fontScale, fontWeight: '700', marginBottom: 4 },
    scanSummaryText: { color: colors.textSecondary, fontSize: 12.5 * fontScale, lineHeight: 18 },
    grid: {},
    gridRow: { flexDirection: 'row' },
    profileRow: {
      flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card,
      borderRadius: 16, borderWidth: 1, borderColor: colors.cardBorder,
      padding: 14, marginTop: 20,
    },
    profileIconWrap: {
      width: 40, height: 40, borderRadius: 10, backgroundColor: colors.overlay,
      alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    profileTitle: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 * fontScale },
    profileSubtitle: { color: colors.textSecondary, fontSize: 11.5 * fontScale, marginTop: 2 },
  });