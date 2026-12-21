import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppContext } from '../context/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n';

import HomeScreen from '../screens/HomeScreen';
import ChatScreen from '../screens/ChatScreen';
import OCRScreen from '../screens/OCRScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const SCREENS = {
  Home: HomeScreen,
  Chat: ChatScreen,
  OCR: OCRScreen,
  History: HistoryScreen,
  Profile: ProfileScreen,
};

export default function TabNavigator() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { language } = useAppContext();
  const { t } = useI18n(language);

  const TABS = [
    { name: 'Home', label: t('tab.home'), icon: 'home-outline' },
    { name: 'Chat', label: t('tab.chat'), icon: 'chatbubble-ellipses-outline' },
    { name: 'OCR', label: t('tab.ocr'), icon: 'scan-outline' },
    { name: 'History', label: t('tab.history'), icon: 'time-outline' },
    { name: 'Profile', label: t('tab.profile'), icon: 'person-outline' },
  ];

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.backgroundSecondary,
          borderTopColor: colors.cardBorder,
          height: 58 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 10),
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const entry = TABS.find((tab) => tab.name === route.name);
          return <Ionicons name={entry.icon} size={size ? size - 2 : 20} color={color} />;
        },
      })}
    >
      {TABS.map((tab) => (
        <Tab.Screen key={tab.name} name={tab.name} component={SCREENS[tab.name]} options={{ title: tab.label }} />
      ))}
    </Tab.Navigator>
  );
}