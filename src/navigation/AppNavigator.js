import React from 'react';
import { View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppContext } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';

import LoginScreen from '../screens/LoginScreen';
import TabNavigator from './TabNavigator';
import OCRScanningScreen from '../screens/OCRScanningScreen';
import DocumentSummaryScreen from '../screens/DocumentSummaryScreen';
import PrivacySecurityScreen from '../screens/PrivacySecurityScreen';
import LanguageScreen from '../screens/LanguageScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { isLoggedIn, hydrated } = useAppContext();
  const { colors } = useTheme();

  // Wait for persisted state (session, theme, history) before choosing the
  // initial route, so a returning user isn't flicked to Login.
  if (!hydrated) {
    return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  }

  const navTheme = {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: colors.background,
      card: colors.background,
      text: colors.textPrimary,
      border: colors.cardBorder,
      primary: colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false }}
        initialRouteName={isLoggedIn ? 'MainTabs' : 'Login'}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="OCRScanning" component={OCRScanningScreen} />
        <Stack.Screen name="DocumentSummary" component={DocumentSummaryScreen} />
        <Stack.Screen name="Language" component={LanguageScreen} />
        <Stack.Screen name="PrivacySecurity" component={PrivacySecurityScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}