import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import ScreenHeader from '../components/ScreenHeader';
import GradientButton from '../components/GradientButton';

function Section({ title, items, iconName, iconColor, styles }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Ionicons name={iconName} size={16} color={iconColor} />
        <Text style={[styles.sectionTitle, { color: iconColor }]}>{title}</Text>
      </View>
      {items.map((item, idx) => (
        <View key={idx} style={styles.bulletRow}>
          <View style={styles.dot} />
          <Text style={styles.bulletText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

function buildSummaryText(doc) {
  const sections = [
    `File: ${doc.fileName}`,
    doc.meta,
    `Source: ${doc.sourceLabel}`,
    '',
    'KEY POINTS',
    ...(doc.keyPoints || []).map((p) => `- ${p}`),
    '',
    'RISKS',
    ...(doc.risks || []).map((p) => `- ${p}`),
    '',
    'IMPORTANT CLAUSES',
    ...(doc.clauses || []).map((p) => `- ${p}`),
    '',
    'EXTRACTED TEXT',
    ...(doc.extractedText || []),
  ];
  return sections.filter((line) => line !== undefined).join('\n');
}

function sanitizeFileName(name) {
  return (name || 'document').replace(/[^a-zA-Z0-9._-]/g, '_');
}

export default function DocumentSummaryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { activeSummary, currentDocumentSummary, importSummaryToChat, language } = useAppContext();
  const { t } = useI18n(language);
  const doc = activeSummary ?? currentDocumentSummary;
  const styles = useThemedStyles(makeStyles);

  const shareSummary = async () => {
    try {
      await Share.share({ message: buildSummaryText(doc), title: doc.fileName });
    } catch (e) {
      // user cancelled the share sheet
    }
  };

  const downloadSummary = async () => {
    const text = buildSummaryText(doc);

    if (Platform.OS === 'web') {
      const blob = new Blob([text], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sanitizeFileName(doc.fileName)}_summary.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return;
    }

    try {
      const FileSystem = require('expo-file-system/legacy');
      const uri = `${FileSystem.cacheDirectory}legal-summary-${Date.now()}.txt`;
      await FileSystem.writeAsStringAsync(uri, text, {
        encoding: FileSystem.EncodingType.UTF8,
      });
      await Share.share({ url: uri, message: doc.fileName });
    } catch (e) {
      // file write or share failed — mirrored manually later if needed
      try {
        await Share.share({ message: text });
      } catch (_) {
        // ignore
      }
    }
  };

  const askInChat = () => {
    importSummaryToChat(doc);
    navigation.navigate('MainTabs', { screen: 'Chat' });
  };

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 16 }}>
        <ScreenHeader title={t('summary.title')} rightIcon="share-social-outline" onRightPress={shareSummary} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: insets.bottom + 28 }}>
        <View style={styles.fileRow}>
          <View style={styles.fileIconWrap}>
            <Ionicons name="document-text" size={20} color={styles.colors.danger} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.fileName}>{doc.fileName}</Text>
            <Text style={styles.fileMeta}>{doc.meta}</Text>
          </View>
        </View>

        <View style={styles.sourceCard}>
          <Text style={styles.sourceLabel}>{t('summary.source')}</Text>
          <Text style={styles.sourceText}>{doc.sourceLabel}</Text>
        </View>

        <Section
          title={t('summary.keyPoints')}
          items={doc.keyPoints}
          iconName="checkmark-circle-outline"
          iconColor={styles.colors.accentBlue}
          styles={styles}
        />
        <Section
          title={t('summary.risks')}
          items={doc.risks}
          iconName="warning-outline"
          iconColor={styles.colors.warning}
          styles={styles}
        />
        <Section
          title={t('summary.clauses')}
          items={doc.clauses}
          iconName="bookmark-outline"
          iconColor={styles.colors.primary}
          styles={styles}
        />
        <Section
          title={t('summary.extracted')}
          items={doc.extractedText || []}
          iconName="scan-outline"
          iconColor={styles.colors.accentCyan}
          styles={styles}
        />

        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.downloadBtn} onPress={downloadSummary}>
            <Ionicons name="download-outline" size={16} color={styles.colors.textPrimary} />
            <Text style={styles.downloadText}>{t('summary.download')}</Text>
          </TouchableOpacity>
          <GradientButton
            title={t('summary.askInChat')}
            icon="chatbubble-outline"
            onPress={askInChat}
            style={{ flex: 1, marginLeft: 10 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    fileRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      padding: 14,
      marginBottom: 18,
    },
    fileIconWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.danger + '22',
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    fileName: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 * fontScale },
    fileMeta: { color: colors.textMuted, fontSize: 11 * fontScale, marginTop: 2 },
    sourceCard: {
      backgroundColor: colors.overlay,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 14,
      marginBottom: 14,
    },
    sourceLabel: {
      color: colors.primary,
      fontSize: 11.5 * fontScale,
      fontWeight: '700',
      textTransform: 'uppercase',
      marginBottom: 6,
    },
    sourceText: { color: colors.textPrimary, fontSize: 12.5 * fontScale },
    section: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      padding: 14,
      marginBottom: 14,
    },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    sectionTitle: { fontWeight: '700', fontSize: 13.5 * fontScale, marginLeft: 8 },
    bulletRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
    dot: {
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.textMuted,
      marginTop: 7,
      marginRight: 8,
    },
    bulletText: {
      color: colors.textSecondary,
      fontSize: 12.5 * fontScale,
      lineHeight: 18,
      flex: 1,
    },
    actionsRow: { flexDirection: 'row', marginTop: 6, marginBottom: 20 },
    downloadBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      paddingHorizontal: 18,
    },
    downloadText: { color: colors.textPrimary, marginLeft: 8, fontWeight: '600', fontSize: 13.5 * fontScale },
  });