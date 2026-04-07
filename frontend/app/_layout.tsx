import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import React, { useEffect } from 'react';

export default function RootLayout() {
  // Fix web tab bar label clipping caused by body overflow:hidden
  useEffect(function() {
    if (Platform.OS === 'web') {
      var style = document.createElement('style');
      style.textContent = '[role="tablist"] * { overflow: visible !important; }';
      document.head.appendChild(style);
    }
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="browser"
          options={{
            headerShown: false,
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
        <Stack.Screen name="flight-status" />
      </Stack>
    </SafeAreaProvider>
  );
}
