import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastContainer } from '../components/toast';
import { loadSession } from './session';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await loadSession();
        setIsLoggedIn(!!session?.mobile);
      } catch {
        setIsLoggedIn(false);
      } finally {
        setIsReady(true);
      }
    };
    checkSession();
  }, [segments]); // Re-check on segment change

  useEffect(() => {
    if (!isReady) return;

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup' || segments[0] === 'otp';

    if (!isLoggedIn && !inAuthGroup) {
      router.replace('/login');
    }
  }, [isReady, isLoggedIn, segments, router]);

  if (!isReady) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F6F4' }}>
        <ActivityIndicator size="large" color="#E9A13E" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="options" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="redeem" />
        <Stack.Screen name="redeem-success" />
        <Stack.Screen name="payment-success" />
        <Stack.Screen name="terms" />
        <Stack.Screen name="privacy" />
      </Stack>
      <ToastContainer />
    </SafeAreaProvider>
  );
}
