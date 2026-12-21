import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { HAS_GEMINI_KEY } from '../config';
import { getActiveModel } from '../services/gemini';
import { useI18n } from '../i18n';
import GradientButton from '../components/GradientButton';

export default function ProfileScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    currentDocumentSummary,
    email,
    language,
    logout,
    profileName,
    updateProfile,
  } = useAppContext();
  const styles = useThemedStyles(makeStyles);
  const { t } = useI18n(language);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(profileName);
  const [editEmail, setEditEmail] = useState(email);

  const toggleEdit = () => {
    if (editing) {
      updateProfile(editName, editEmail);
      setEditing(false);
      Alert.alert(t('profile.updated'), t('profile.updatedMsg'));
      return;
    }
    setEditName(profileName);
    setEditEmail(email);
    setEditing(true);
  };

  const aiStatus = HAS_GEMINI_KEY
    ? `Live — ${getActiveModel()}`
    : 'Offline demo — add key in .env';

  const openAiStatus = () => {
    Alert.alert(
      'AI Model',
      HAS_GEMINI_KEY
        ? `Connected to Google Gemini (free tier). Chat and OCR run live — currently on ${getActiveModel()}, and it auto-switches to another free model if one hits its daily limit.`
        : 'No API key found. To go live: open the .env file at the project root, set EXPO_PUBLIC_GEMINI_API_KEY to a free Google AI Studio key, then restart `npx expo start`.'
    );
  };

  const menu = [
    { id: 'language', icon: 'language-outline', label: t('profile.language'), value: language, route: 'Language' },
    { id: 'privacy', icon: 'shield-checkmark-outline', label: t('profile.privacy'), route: 'PrivacySecurity' },
    { id: 'ai', icon: 'sparkles-outline', label: t('profile.aiModel'), value: aiStatus, onPress: openAiStatus },
    {
      id: 'help',
      icon: 'help-circle-outline',
      label: t('profile.help'),
      onPress: () =>
        Alert.alert(t('profile.help'), 'Scan a document in the OCR tab, chat with the assistant, and manage everything from Profile & Privacy. Works offline in demo mode if no AI key is set.'),
    },
    {
      id: 'about',
      icon: 'information-circle-outline',
      label: t('profile.about'),
      onPress: () => Alert.alert(t('profile.about'), `AI-powered legal Q&A, OCR scanning, and summaries. Latest scanned file: ${currentDocumentSummary.fileName}`),
    },
  ];

  const handleLogout = () => {
    logout();
    navigation.replace('Login');
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 28 }}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{t('profile.title')}</Text>
          <TouchableOpacity onPress={toggleEdit}>
            <Ionicons name={editing ? 'checkmark-circle-outline' : 'create-outline'} size={21} color={styles.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={34} color={styles.colors.white} />
          </View>

          {editing ? (
            <View style={styles.editFields}>
              <TextInput
                style={styles.editInput}
                value={editName}
                onChangeText={setEditName}
                placeholder="Name"
                placeholderTextColor={styles.colors.textMuted}
                autoCapitalize="words"
              />
              <TextInput
                style={styles.editInput}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="Email"
                placeholderTextColor={styles.colors.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Text style={styles.editHint}>{t('profile.editHint')}</Text>
            </View>
          ) : (
            <>
              <Text style={styles.name}>{profileName}</Text>
              <Text style={styles.email}>{email}</Text>
            </>
          )}
        </View>

        <View style={styles.menu}>
          {menu.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.menuRow}
              onPress={() => {
                if (item.route) {
                  navigation.navigate(item.route);
                  return;
                }
                item.onPress?.();
              }}
            >
              <View style={styles.menuIconWrap}>
                <Ionicons name={item.icon} size={18} color={styles.colors.primary} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              {item.value && <Text style={styles.menuValue}>{item.value}</Text>}
              <Ionicons name="chevron-forward" size={18} color={styles.colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <GradientButton title={t('profile.logout')} icon="log-out-outline" onPress={handleLogout} style={{ marginTop: 10 }} />
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    title: { color: colors.textPrimary, fontSize: 20 * fontScale, fontWeight: '800' },
    profileCard: { alignItems: 'center', marginBottom: 26 },
    avatar: {
      width: 84,
      height: 84,
      borderRadius: 42,
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    name: { color: colors.textPrimary, fontSize: 17 * fontScale, fontWeight: '700' },
    email: { color: colors.textSecondary, fontSize: 12.5 * fontScale, marginTop: 3 },
    editFields: { width: '100%', paddingHorizontal: 10, alignItems: 'stretch' },
    editInput: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 10,
      paddingHorizontal: 14,
      height: 44,
      color: colors.textPrimary,
      fontSize: 14 * fontScale,
      marginBottom: 10,
    },
    editHint: { color: colors.textMuted, fontSize: 11 * fontScale, textAlign: 'center' },
    menu: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 16,
      marginBottom: 24,
      overflow: 'hidden',
    },
    menuRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    menuIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    menuLabel: { flex: 1, color: colors.textPrimary, fontSize: 13.5 * fontScale, fontWeight: '500' },
    menuValue: { color: colors.textMuted, fontSize: 12.5 * fontScale, marginRight: 8 },
  });