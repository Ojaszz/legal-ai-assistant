import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '../theme/ThemeContext';

export default function FeatureCard({ icon, iconColor, title, subtitle, onPress, style }) {
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={[styles.card, style]}>
      <View style={[styles.iconWrap, { backgroundColor: iconColor + '22', borderColor: iconColor + '55' }]}>
        <Ionicons name={icon} size={22} color={iconColor} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    card: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.cardBorder,
      padding: 14,
      minHeight: 118,
    },
    iconWrap: {
      width: 40,
      height: 40,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    title: {
      color: colors.textPrimary,
      fontWeight: '700',
      fontSize: 14 * fontScale,
      marginBottom: 4,
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 11.5 * fontScale,
      lineHeight: 15,
    },
  });