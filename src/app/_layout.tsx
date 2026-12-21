import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Text } from 'react-native';

import { StoreProvider } from '../store';
import { colors } from '../theme';

function TabIcon({ symbol }: { symbol: string }) {
  return <Text style={{ fontSize: 20 }}>{symbol}</Text>;
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="light" />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
        }}>
        <Tabs.Screen
          name="index"
          options={{ title: 'Home', tabBarIcon: () => <TabIcon symbol="🏠" /> }}
        />
        <Tabs.Screen
          name="tenants"
          options={{ title: 'Tenants', tabBarIcon: () => <TabIcon symbol="👥" /> }}
        />
        <Tabs.Screen
          name="add"
          options={{ title: 'Add', tabBarIcon: () => <TabIcon symbol="➕" /> }}
        />
        <Tabs.Screen
          name="premium"
          options={{ title: 'Premium', tabBarIcon: () => <TabIcon symbol="⭐" /> }}
        />
        <Tabs.Screen
          name="settings"
          options={{ title: 'Settings', tabBarIcon: () => <TabIcon symbol="⚙️" /> }}
        />
        {/* Detail screens opened from lists — not shown in the tab bar. */}
        <Tabs.Screen name="collect/[id]" options={{ href: null }} />
        <Tabs.Screen name="receipt/[id]" options={{ href: null }} />
      </Tabs>
    </StoreProvider>
  );
}
