import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import ScreenHeader from '../components/ScreenHeader';

function Row({ icon, label, value, onPress, isSwitch, switchValue, onSwitchChange, danger, styles }) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={isSwitch} activeOpacity={0.7}>
      <View style={[styles.iconWrap, danger && { backgroundColor: styles.colors.danger + '22' }]}>
        <Ionicons name={icon} size={16} color={danger ? styles.colors.danger : styles.colors.primary} />
      </View>
      <Text style={[styles.rowLabel, danger && { color: styles.colors.danger }]}>{label}</Text>
      {isSwitch ? (
        <Switch
          value={switchValue}
          onValueChange={onSwitchChange}
          trackColor={{ false: styles.colors.cardBorder, true: styles.colors.primary }}
          thumbColor={styles.colors.white}
        />
      ) : (
        <>
          {value ? <Text style={styles.rowValue}>{value}</Text> : null}
          <Ionicons name="chevron-forward" size={16} color={styles.colors.textMuted} />
        </>
      )}
    </TouchableOpacity>
  );
}

export default function PrivacySecurityScreen() {
  const insets = useSafeAreaInsets();
  const {
    clearChatHistory,
    clearSearchHistory,
    language,
    privacy,
    setPrivacySetting,
    changePassword,
  } = useAppContext();
  const { t } = useI18n(language);
  const styles = useThemedStyles(makeStyles);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');

  const hasPassword = Boolean(privacy.storedPassword);

  const submitPassword = () => {
    if (newPw !== confirmPw) {
      setPwError('New password confirmation does not match.');
      return;
    }
    const result = changePassword(currentPw, newPw);
    if (result.error) {
      setPwError(result.error);
      return;
    }
    setPwError('');
    setCurrentPw('');
    setNewPw('');
    setConfirmPw('');
    setPasswordOpen(false);
    Alert.alert(t('profile.updated'), 'Stored locally on this device. Production apps should use a real backend.');
  };

  const manageData = () => {
    Alert.alert(
      'Manage Data',
      'This clears all chat messages and search history stored on this device. Your profile and settings are kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            clearChatHistory();
            clearSearchHistory();
            Alert.alert('Data Cleared', 'Chat and search history were removed from this device.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 16 }}>
        <ScreenHeader title={t('privacy.title')} />
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 0, paddingBottom: insets.bottom + 28 }}>
        <Text style={styles.sectionLabel}>{t('privacy.privacy')}</Text>
        <View style={styles.card}>
          <Row
            icon="chatbubbles-outline"
            label={t('privacy.clearChat')}
            onPress={() => {
              clearChatHistory();
              Alert.alert(t('privacy.clearChat'), 'The chat tab has been reset to the starter conversation.');
            }}
            styles={styles}
          />
          <Row
            icon="search-outline"
            label={t('privacy.clearSearch')}
            onPress={() => {
              clearSearchHistory();
              Alert.alert(t('privacy.clearSearch'), 'Previous searches were removed from the History tab.');
            }}
            styles={styles}
          />
          <Row icon="server-outline" label={t('privacy.manageData')} onPress={manageData} styles={styles} />
        </View>

        <Text style={styles.sectionLabel}>{t('privacy.security')}</Text>
        <View style={styles.card}>
          <Row
            icon="key-outline"
            label={t('privacy.changePassword')}
            value={hasPassword ? t('privacy.set') : t('privacy.notSet')}
            onPress={() => setPasswordOpen((prev) => !prev)}
            styles={styles}
          />
          {passwordOpen && (
            <View style={styles.passwordForm}>
              {hasPassword && (
                <TextInput
                  style={styles.pwInput}
                  placeholder="Current password"
                  placeholderTextColor={styles.colors.textMuted}
                  secureTextEntry
                  value={currentPw}
                  onChangeText={setCurrentPw}
                />
              )}
              <TextInput
                style={styles.pwInput}
                placeholder="New password (min 6 characters)"
                placeholderTextColor={styles.colors.textMuted}
                secureTextEntry
                value={newPw}
                onChangeText={setNewPw}
              />
              <TextInput
                style={styles.pwInput}
                placeholder="Confirm new password"
                placeholderTextColor={styles.colors.textMuted}
                secureTextEntry
                value={confirmPw}
                onChangeText={setConfirmPw}
              />
              {pwError ? <Text style={styles.pwError}>{pwError}</Text> : null}
              <TouchableOpacity style={styles.savePwBtn} onPress={submitPassword}>
                <Ionicons name="checkmark" size={15} color={styles.colors.white} />
                <Text style={styles.savePwText}>{t('privacy.savePassword')}</Text>
              </TouchableOpacity>
              <Text style={styles.pwNote}>{t('privacy.pwNote')}</Text>
            </View>
          )}
          <Row
            icon="shield-checkmark-outline"
            label={t('privacy.twoFA')}
            isSwitch
            switchValue={privacy.twoFA}
            onSwitchChange={(value) => setPrivacySetting('twoFA', value)}
            styles={styles}
          />
        </View>

        <Text style={styles.sectionLabel}>{t('privacy.permissions')}</Text>
        <View style={styles.card}>
          <Row
            icon="camera-outline"
            label={t('privacy.camera')}
            value={privacy.cameraAllowed ? t('privacy.allowed') : t('privacy.denied')}
            onPress={() => setPrivacySetting('cameraAllowed', !privacy.cameraAllowed)}
            styles={styles}
          />
          <Row
            icon="folder-outline"
            label={t('privacy.storage')}
            value={privacy.storageAllowed ? t('privacy.allowed') : t('privacy.denied')}
            onPress={() => setPrivacySetting('storageAllowed', !privacy.storageAllowed)}
            styles={styles}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    sectionLabel: {
      color: colors.textSecondary,
      fontSize: 12 * fontScale,
      fontWeight: '700',
      marginTop: 18,
      marginBottom: 10,
      textTransform: 'uppercase',
    },
    card: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      overflow: 'hidden',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 13,
      paddingHorizontal: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.cardBorder,
    },
    iconWrap: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    rowLabel: { flex: 1, color: colors.textPrimary, fontSize: 13.5 * fontScale },
    rowValue: { color: colors.textMuted, fontSize: 12.5 * fontScale, marginRight: 8 },
    passwordForm: { paddingHorizontal: 14, paddingVertical: 12 },
    pwInput: {
      backgroundColor: colors.backgroundSecondary,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 10,
      paddingHorizontal: 12,
      height: 42,
      color: colors.textPrimary,
      fontSize: 13 * fontScale,
      marginBottom: 10,
    },
    pwError: { color: colors.danger, fontSize: 11.5 * fontScale, marginBottom: 8 },
    savePwBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      borderRadius: 10,
      paddingVertical: 11,
      marginTop: 2,
    },
    savePwText: { color: colors.white, fontWeight: '700', fontSize: 13 * fontScale, marginLeft: 6 },
    pwNote: { color: colors.textMuted, fontSize: 10.5 * fontScale, marginTop: 8, textAlign: 'center' },
  });