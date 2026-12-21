import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import ScreenHeader from '../components/ScreenHeader';

export default function OCRScanningScreen({ navigation }) {
  const { analyzePendingDocument, language } = useAppContext();
  const { t } = useI18n(language);
  const [stepIndex, setStepIndex] = useState(0);
  const [failed, setFailed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [started, setStarted] = useState(false);

  const mountedRef = useRef(true);
  const analyzeRef = useRef(analyzePendingDocument);
  analyzeRef.current = analyzePendingDocument;

  const styles = useThemedStyles(makeStyles);

  const STEPS = [t('scan.steps.read'), t('scan.steps.extract'), t('scan.steps.summarize')];

  const runScan = useCallback(() => {
    setFailed(false);
    setStepIndex(0);
    setStarted(true);

    (async () => {
      try {
        await analyzeRef.current((phase) => {
          if (mountedRef.current) {
            setStepIndex(phase === 'read' ? 0 : phase === 'extract' ? 1 : 2);
          }
        });
        if (mountedRef.current) {
          navigation.replace('DocumentSummary');
        }
      } catch (err) {
        if (mountedRef.current) {
          setErrorMsg(err?.message || t('scan.failedHint'));
          setFailed(true);
        }
      }
    })();
  }, [navigation]);

  useEffect(() => {
    mountedRef.current = true;
    runScan();
    return () => {
      mountedRef.current = false;
    };
  }, [runScan]);

  useEffect(() => {
    if (!failed) return;
    Alert.alert(t('scan.alertTitle'), errorMsg, [
      { text: t('scan.goBack'), style: 'cancel', onPress: () => navigation.goBack() },
      { text: t('scan.retry'), onPress: runScan },
    ]);
  }, [failed, errorMsg, navigation, runScan]);

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 4 }}>
        <ScreenHeader title={t('ocr.title')} />
      </View>

      <View style={styles.center}>
        <View style={styles.docIconWrap}>
          <Ionicons name="document-text-outline" size={64} color={styles.colors.primary} />
        </View>
        <Text style={styles.extracting}>
          {failed ? t('scan.failed') : STEPS[stepIndex]}...
        </Text>
        <Text style={styles.hint}>
          {failed ? t('scan.failedHint') : t('scan.progressHint')}
        </Text>

        <View style={styles.progressCircle}>
          {failed ? (
            <Ionicons name="alert-circle-outline" size={34} color={styles.colors.danger} />
          ) : (
            <ActivityIndicator size="large" color={styles.colors.primary} />
          )}
        </View>

        <View style={styles.stepsWrap}>
          {STEPS.map((step, idx) => {
            const done = idx < stepIndex || (failed && idx < stepIndex);
            const active = idx === stepIndex && !failed;
            return (
              <View key={step} style={styles.stepRow}>
                <Ionicons
                  name={done ? 'checkmark-circle' : active ? 'ellipse' : 'ellipse-outline'}
                  size={20}
                  color={
                    done
                      ? styles.colors.success
                      : active
                        ? styles.colors.primary
                        : styles.colors.textMuted
                  }
                />
                <Text style={[styles.stepText, (done || active) && { color: styles.colors.textPrimary }]}>
                  {step}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {started && !failed ? (
        <Text style={styles.footNote}>{t('scan.footNote')}</Text>
      ) : null}
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background, paddingTop: 8 },
    center: { flex: 1, alignItems: 'center', paddingHorizontal: 30, paddingTop: 20 },
    docIconWrap: {
      width: 110,
      height: 110,
      borderRadius: 24,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 22,
    },
    extracting: { color: colors.textPrimary, fontSize: 18 * fontScale, fontWeight: '700', marginBottom: 6 },
    hint: {
      color: colors.textSecondary,
      fontSize: 12.5 * fontScale,
      textAlign: 'center',
      marginBottom: 26,
      paddingHorizontal: 8,
    },
    progressCircle: {
      width: 96,
      height: 96,
      borderRadius: 48,
      borderWidth: 6,
      borderColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 30,
    },
    stepsWrap: { width: '100%' },
    stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    stepText: { color: colors.textMuted, marginLeft: 10, fontSize: 13.5 * fontScale },
    footNote: {
      color: colors.textMuted,
      fontSize: 11.5 * fontScale,
      textAlign: 'center',
      marginBottom: 18,
    },
  });