import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import { LinearGradient } from 'expo-linear-gradient';
import { quickPrompts } from '../data/mockData';

export default function ChatScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    currentDocumentSummary,
    language,
    messages,
    sendChatMessage,
    isTyping,
    chatError,
    chatNotice,
  } = useAppContext();
  const { t } = useI18n(language);
  const [input, setInput] = useState('');
  const listRef = useRef(null);
  const lastTextRef = useRef('');
  const styles = useThemedStyles(makeStyles);

  const send = (text) => {
    const msgText = text ?? input;
    if (!msgText.trim() || isTyping) return;
    lastTextRef.current = msgText.trim();
    sendChatMessage(msgText);
    setInput('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const retry = () => {
    if (!lastTextRef.current) return;
    sendChatMessage(lastTextRef.current, { skipUserAppend: true });
  };

  const footer = () => {
    if (isTyping) {
      return (
        <View style={styles.typingRow}>
          <LinearGradient colors={styles.gradients.primary} style={styles.botAvatar}>
            <Ionicons name="scale-outline" size={14} color={styles.colors.white} />
          </LinearGradient>
          <View style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}>
            <ActivityIndicator size="small" color={styles.colors.primary} />
            <Text style={styles.typingText}>{t('chat.thinking')}</Text>
          </View>
        </View>
      );
    }

    if (messages.length <= 1) {
      const PROMPT_KEYS = {
        summarize: 'chat.prompt.summarize',
        section14: 'chat.prompt.section14',
        risks: 'chat.prompt.risks',
      };
      return (
        <View style={{ marginTop: 6 }}>
          <Text style={styles.tryText}>{t('chat.tryAsking')}</Text>
          {quickPrompts.map((prompt) => (
            <TouchableOpacity
              key={prompt.id}
              style={styles.promptChip}
              onPress={() => send(t(PROMPT_KEYS[prompt.id]) || prompt.label)}
              disabled={isTyping}
            >
              <Ionicons name={prompt.icon} size={16} color={styles.colors.primary} />
              <Text style={styles.promptText}>{t(PROMPT_KEYS[prompt.id])}</Text>
            </TouchableOpacity>
          ))}
        </View>
      );
    }

    return null;
  };

  const renderItem = ({ item }) => {
    const isBot = item.sender === 'bot';
    return (
      <View style={[styles.msgRow, { justifyContent: isBot ? 'flex-start' : 'flex-end' }]}>
        {isBot && (
          <LinearGradient colors={styles.gradients.primary} style={styles.botAvatar}>
            <Ionicons name="scale-outline" size={14} color={styles.colors.white} />
          </LinearGradient>
        )}
        <View style={[styles.bubble, isBot ? styles.bubbleBot : styles.bubbleUser]}>
          <Text style={[styles.bubbleText, !isBot && { color: styles.colors.white }]}>
            {item.text}
          </Text>
          <Text style={styles.bubbleTime}>{item.time}</Text>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={insets.bottom + 72}
    >
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View>
          <Text style={styles.headerTitle}>{t('chat.title')}</Text>
          <Text style={styles.headerSubtitle}>
            {t('chat.subtitle')}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation?.navigate('OCR')}>
          <Ionicons name="sparkles-outline" size={22} color={styles.colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 10 }}
        ListFooterComponent={footer}
      />

      {chatNotice ? (
        <View style={styles.noticeBanner}>
          <Ionicons name="swap-horizontal-outline" size={15} color={styles.colors.warning} />
          <Text style={styles.noticeText}>{chatNotice}</Text>
        </View>
      ) : null}

      {chatError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="cloud-offline-outline" size={15} color={styles.colors.warning} />
          <Text style={styles.errorText}>{chatError}</Text>
          {lastTextRef.current ? (
            <TouchableOpacity onPress={retry} style={styles.retryBtn}>
              <Text style={styles.retryText}>{t('scan.retry')}</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <TouchableOpacity
          style={styles.attachBtn}
          onPress={() => navigation?.navigate('OCR')}
        >
          <Ionicons name="attach-outline" size={20} color={styles.colors.textMuted} />
        </TouchableOpacity>
        <TextInput
          style={styles.textInput}
          placeholder={t('chat.placeholder')}
          placeholderTextColor={styles.colors.textMuted}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => send()}
        />
        <TouchableOpacity
          onPress={() => send()}
          disabled={isTyping}
          style={{ opacity: isTyping ? 0.5 : 1 }}
        >
          <LinearGradient colors={styles.gradients.primary} style={styles.sendBtn}>
            <Ionicons name="send" size={16} color={styles.colors.white} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const makeStyles = ({ colors, gradients, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingBottom: 8,
    },
    headerTitle: { color: colors.textPrimary, fontSize: 20 * fontScale, fontWeight: '800' },
    headerSubtitle: {
      color: colors.textSecondary,
      fontSize: 12.5 * fontScale,
      marginTop: 4,
      maxWidth: 260,
    },
    msgRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 14 },
    botAvatar: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    bubble: { maxWidth: '78%', padding: 12, borderRadius: 16 },
    bubbleBot: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderTopLeftRadius: 4,
    },
    bubbleUser: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
    bubbleText: { color: colors.textPrimary, fontSize: 13.5 * fontScale, lineHeight: 19 },
    bubbleTime: {
      color: colors.textMuted,
      fontSize: 10 * fontScale,
      marginTop: 6,
      textAlign: 'right',
    },
    typingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    typingBubble: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
    },
    typingText: {
      color: colors.textSecondary,
      fontSize: 12.5 * fontScale,
      marginLeft: 8,
      fontStyle: 'italic',
    },
    tryText: {
      color: colors.textSecondary,
      fontSize: 12.5 * fontScale,
      marginBottom: 10,
      marginTop: 4,
    },
    promptChip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.overlay,
      borderWidth: 1,
      borderColor: colors.primary + '55',
      borderRadius: 12,
      paddingVertical: 10,
      paddingHorizontal: 14,
      marginBottom: 8,
    },
    promptText: { color: colors.primary, marginLeft: 8, fontSize: 13 * fontScale, fontWeight: '600' },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
      backgroundColor: colors.backgroundSecondary,
    },
    errorText: { flex: 1, color: colors.textSecondary, fontSize: 11.5 * fontScale, marginLeft: 8 },
    retryBtn: { marginLeft: 10 },
    noticeBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
      backgroundColor: colors.backgroundSecondary,
    },
    noticeText: { flex: 1, color: colors.textSecondary, fontSize: 11.5 * fontScale, marginLeft: 8 },
    retryText: { color: colors.primary, fontWeight: '700', fontSize: 12 * fontScale },
    inputBar: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 12,
      borderTopWidth: 1,
      borderTopColor: colors.cardBorder,
      backgroundColor: colors.backgroundSecondary,
    },
    attachBtn: { padding: 6, marginRight: 4 },
    textInput: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      paddingHorizontal: 16,
      height: 42,
      color: colors.textPrimary,
      fontSize: 13.5 * fontScale,
      marginRight: 8,
    },
    sendBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  });