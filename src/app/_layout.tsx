import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { TransactionProvider } from '../context/TransactionContext';
import { colors } from '../constants/appTheme';

// Menjaga akses: belum login -> tidak boleh masuk area aplikasi; sudah login -> tidak perlu ke layar auth.
function AuthGate() {
  const { ready, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const first = segments[0] as string | undefined;

  useEffect(() => {
    if (!ready) return;
    const inApp = first === '(tabs)' || first === 'tambah-transaksi';
    const inAuth = first === 'login' || first === 'register' || first === 'onboarding';
    if (!user && inApp) router.replace('/login');
    else if (user && inAuth) router.replace('/beranda');
  }, [ready, user, first, router]);

  return null;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <TransactionProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
            <Stack.Screen name="tambah-transaksi" options={{ animation: 'slide_from_bottom' }} />
          </Stack>
          <AuthGate />
        </TransactionProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
