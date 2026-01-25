import { Stack, useRouter, useSegments } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastContainer } from '../components/toast';
import SplashScreen from '../components/splash-screen';
import { loadSession } from './session';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashFinished, setSplashFinished] = useState(false);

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
  }, []); // Only check once on mount

  // Update login state when navigating to home/tabs (after successful login)
  useEffect(() => {
    if (!isReady) return;

    const checkLoginStatus = async () => {
      const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup' || segments[0] === 'otp';
      const inMainApp = segments[0] === '(tabs)' || segments[0] === undefined;

      // Always check session status to detect logout
      const session = await loadSession();
      const loggedIn = !!session?.mobile;

      // Update state if changed
      if (loggedIn !== isLoggedIn) {
        setIsLoggedIn(loggedIn);
      }

      // If navigating to main app, check if logged in
      if (inMainApp) {
        if (!loggedIn) {
          router.replace('/login');
        }
      } else if (!loggedIn && !inAuthGroup) {
        // If not logged in and not in auth screens, redirect to login
        router.replace('/login');
      }
    };

    checkLoginStatus();
  }, [isReady, segments, router]);

  // Show splash screen first, only once
  if (showSplash && !splashFinished) {
    return <SplashScreen onFinish={() => {
      setShowSplash(false);
      setSplashFinished(true);
    }} />;
  }

  // Only show loading indicator if splash is done but not ready
  if (!isReady && splashFinished) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F6F4' }}>
        <ActivityIndicator size="large" color="#E9A13E" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <Stack 
        screenOptions={{ 
          headerShown: false,
          gestureEnabled: true,
          animation: 'slide_from_right',
          fullScreenGestureEnabled: true,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="options" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="redeem" />
        <Stack.Screen name="redeem-success" />
        <Stack.Screen name="payment-success" />
        <Stack.Screen name="upi-management" />
        <Stack.Screen name="terms" />
        <Stack.Screen name="privacy" />
      </Stack>
      <ToastContainer />
    </SafeAreaProvider>
  );
}
