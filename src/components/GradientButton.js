import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '../theme/ThemeContext';

export default function GradientButton({ title, onPress, icon, style, disabled }) {
  const styles = useThemedStyles(makeStyles);

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} disabled={disabled} style={style}>
      <LinearGradient
        colors={styles.gradients.button}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.button, disabled && { opacity: 0.5 }]}
      >
        <Text style={styles.text}>{title}</Text>
        {icon && <Ionicons name={icon} size={18} color={styles.colors.white} style={{ marginLeft: 8 }} />}
      </LinearGradient>
    </TouchableOpacity>
  );
}

const makeStyles = ({ colors, fontScale }) =>
  StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 15,
      borderRadius: 14,
    },
    text: {
      color: colors.white,
      fontSize: 16 * fontScale,
      fontWeight: '700',
    },
  });