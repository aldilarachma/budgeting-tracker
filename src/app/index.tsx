import React, { useEffect } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors } from '../constants/appTheme';
import { Txt } from '../components/ui';

// Layar 1: Splash. Setelah ±1,6 detik arahkan sesuai status (sudah login / sudah lihat onboarding).
export default function Splash() {
  const router = useRouter();
  const { ready, user, onboarded } = useAuth();

  useEffect(() => {
    if (!ready) return undefined;
    const t = setTimeout(() => {
      router.replace(user ? '/beranda' : onboarded ? '/login' : '/onboarding');
    }, 1600);
    return () => clearTimeout(t);
  }, [ready, user, onboarded, router]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center' }}>
      <Txt weight="semibold" size={12} color={colors.muted} style={{ marginTop: 64, letterSpacing: 3 }}>
        LANGKAH KECIL, MASA DEPAN BESAR
      </Txt>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: 170, height: 170, borderRadius: 85, backgroundColor: colors.yellowSoft, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 86, height: 86, borderRadius: 28, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="wallet-outline" size={44} color={colors.ink} />
          </View>
        </View>
        <Txt size={40} style={{ marginTop: 36, textAlign: 'center', lineHeight: 46 }}>{'Budgeting\nTracker'}</Txt>
        <Txt size={16} color={colors.muted} style={{ marginTop: 18, textAlign: 'center', lineHeight: 24 }}>
          {'Selamat datang.\nKeuangan tenang, kuliah nyaman.'}
        </Txt>
      </View>
      <View style={{ alignItems: 'center', marginBottom: 40 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.yellow, marginBottom: 14 }} />
        <Txt size={13} color={colors.muted}>Teman atur uang mahasiswa</Txt>
      </View>
    </SafeAreaView>
  );
}
