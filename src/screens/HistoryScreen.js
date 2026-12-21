import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useThemedStyles } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import ScreenHeader from '../components/ScreenHeader';

export default function HistoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { history, language, setActiveSummary, setHistory } = useAppContext();
  const { t } = useI18n(language);
  const styles = useThemedStyles(makeStyles);

  const remove = (id) => setHistory((prev) => prev.filter((h) => h.id !== id));

  const openEntry = (item) => {
    if (item.summary) {
      setActiveSummary(item.summary);
      navigation.navigate('DocumentSummary');
      return;
    }
    Alert.alert(
      t('history.noSummary'),
      'This entry was added before documents carried their summaries. Scan a document to link its result here.'
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <TouchableOpacity style={styles.rowBody} onPress={() => openEntry(item)} activeOpacity={item.summary ? 0.6 : 1}>
        <View style={styles.searchIconWrap}>
          <Ionicons
            name={item.summary ? 'document-text-outline' : 'search-outline'}
            size={16}
            color={styles.colors.primary}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.query}>{item.query}</Text>
          <Text style={styles.date}>{item.date}</Text>
          {item.kind && (
            <Text style={styles.kind}>
              {item.kind === 'ocr' ? t('history.kind.ocr') : t('history.kind.chat')}
              {item.summary ? ` • ${t('history.reopen')}` : ''}
            </Text>
          )}
        </View>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => remove(item.id)} hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}>
        <Ionicons name="trash-outline" size={18} color={styles.colors.danger} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={{ paddingHorizontal: 16 }}>
        <ScreenHeader title={t('history.title')} showBack={false} rightIcon="search-outline" />
        <TouchableOpacity
          style={styles.filterRow}
          onPress={() =>
            Alert.alert(
              t('history.title'),
              t('history.count', {
                count: history.length,
                entry: history.length === 1 ? t('history.countOne') : t('history.countOther'),
              })
            )
          }
        >
          <Text style={styles.filterText}>{t('history.allDates')}</Text>
          <Ionicons name="chevron-down" size={16} color={styles.colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingTop: 8, paddingBottom: insets.bottom + 24 }}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.empty}>{t('history.empty')}</Text>
        }
      />
    </View>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    empty: {
      color: colors.textMuted,
      textAlign: 'center',
      marginTop: 40,
      fontSize: 13 * fontScale,
    },
    filterRow: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 10,
    },
    filterText: { color: colors.textPrimary, fontSize: 12.5 * fontScale, marginRight: 6 },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
    },
    rowBody: { flex: 1, flexDirection: 'row', alignItems: 'center', marginRight: 10 },
    searchIconWrap: {
      width: 34,
      height: 34,
      borderRadius: 9,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    query: { color: colors.textPrimary, fontWeight: '600', fontSize: 13.5 * fontScale },
    date: { color: colors.textMuted, fontSize: 11 * fontScale, marginTop: 3 },
    kind: { color: colors.primary, fontSize: 10.5 * fontScale, marginTop: 3, fontWeight: '600' },
  });