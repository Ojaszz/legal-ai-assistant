import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import GradientButton from '../components/GradientButton';

export default function LoginScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { lastEmail, language, login } = useAppContext();
  const { t } = useI18n(language);
  const [email, setEmail] = useState(lastEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const styles = useThemedStyles(makeStyles);

  const handleLogin = () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/@/.test(trimmedEmail)) {
      setError(t('login.errorEmail'));
      return;
    }
    if (password.length < 6) {
      setError(t('login.errorPassword'));
      return;
    }

    setError('');
    login(trimmedEmail, password, true);
    navigation.replace('MainTabs');
  };

  const showStub = (title, message) => Alert.alert(title, message);

  return (
    <LinearGradient colors={['#0b0f1e', '#141a30', '#0b0f1e']} style={styles.flex}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            { paddingTop: Math.max(insets.top + 28, 70), paddingBottom: insets.bottom + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
        >
          <LinearGradient colors={styles.gradients.primary} style={styles.logoWrap}>
            <Ionicons name="scale-outline" size={44} color={styles.colors.white} />
          </LinearGradient>

          <Text style={styles.appName}>{t('login.appName')}</Text>
          <Text style={styles.tagline}>{t('login.tagline')}</Text>

          <View style={styles.form}>
            <Text style={styles.label}>{t('login.email')}</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="mail-outline" size={18} color={styles.colors.textMuted} />
              <TextInput
                placeholder={t('login.emailPlaceholder')}
                placeholderTextColor={styles.colors.textMuted}
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            <Text style={styles.label}>{t('login.password')}</Text>
            <View style={styles.inputWrap}>
              <Ionicons name="lock-closed-outline" size={18} color={styles.colors.textMuted} />
              <TextInput
                placeholder={t('login.passwordPlaceholder')}
                placeholderTextColor={styles.colors.textMuted}
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={styles.colors.textMuted}
                />
              </TouchableOpacity>
            </View>

            {error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : null}

            <TouchableOpacity
              style={styles.forgotWrap}
              onPress={() =>
                showStub(
                  t('login.forgotPassword'),
                  'Local demo auth: reset flows need a real backend. For now, clear the saved password from Privacy & Security and set a new one.'
                )
              }
            >
              <Text style={styles.forgotText}>{t('login.forgotPassword')}</Text>
            </TouchableOpacity>

            <GradientButton title={t('login.submit')} icon="arrow-forward" onPress={handleLogin} style={{ marginTop: 8 }} />

            <View style={styles.signupRow}>
              <Text style={styles.signupText}>{t('login.noAccount')}</Text>
              <TouchableOpacity
                onPress={() =>
                  showStub(
                    t('login.createAccount'),
                    'Local demo auth: log in with any email and a 6+ character password. Real account creation needs a backend.'
                  )
                }
              >
                <Text style={styles.signupLink}>{t('login.createAccount')}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.demoNote}>{t('login.demoNote')}</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const makeStyles = ({ colors, gradients, fontScale }) =>
  StyleSheet.create({
    flex: { flex: 1 },
    container: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 26 },
    logoWrap: {
      width: 92,
      height: 92,
      borderRadius: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 18,
    },
    appName: { color: colors.textPrimary, fontSize: 24 * fontScale, fontWeight: '800', marginBottom: 6 },
    tagline: { color: colors.textSecondary, fontSize: 13 * fontScale, marginBottom: 36 },
    form: { width: '100%' },
    label: { color: colors.textSecondary, fontSize: 12.5 * fontScale, marginBottom: 6, marginTop: 14 },
    inputWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingHorizontal: 14,
      height: 50,
    },
    input: { flex: 1, color: colors.textPrimary, marginLeft: 10, fontSize: 14 * fontScale },
    errorText: { color: colors.danger, fontSize: 12 * fontScale, marginTop: 10 },
    forgotWrap: { alignSelf: 'flex-end', marginTop: 10, marginBottom: 6 },
    forgotText: { color: colors.primary, fontSize: 12.5 * fontScale, fontWeight: '600' },
    signupRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 22 },
    signupText: { color: colors.textSecondary, fontSize: 13 * fontScale },
    signupLink: { color: colors.primary, fontSize: 13 * fontScale, fontWeight: '700' },
    demoNote: {
      color: colors.textMuted,
      fontSize: 11 * fontScale,
      textAlign: 'center',
      marginTop: 18,
      lineHeight: 16,
    },
  });