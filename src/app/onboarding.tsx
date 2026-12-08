import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../constants/appTheme';
import { BrandMark, PrimaryButton, Screen, Txt } from '../components/ui';

// Layar 2: Onboarding.
// Ilustrasi di Figma bisa diekspor (PNG) ke assets/images/onboarding.png lalu ganti blok "placeholder" di bawah dengan:
//   <Image source={require('@/assets/images/onboarding.png')} style={{ width: '100%', height: '100%' }} contentFit="cover" />
// (Image dari 'expo-image' yang sudah terpasang di project Anda)
export default function Onboarding() {
  const router = useRouter();
  const { markOnboarded } = useAuth();

  const goRegister = async () => { await markOnboarded(); router.push('/register'); };
  const goLogin = async () => { await markOnboarded(); router.push('/login'); };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 }}>
          <BrandMark size={40} />
          <Txt weight="bold" size={16}>Budgeting Tracker</Txt>
        </View>

        {/* placeholder ilustrasi */}
        <View style={{ height: 300, borderRadius: 32, backgroundColor: '#F8EDDB', marginTop: 28, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 18 }}>
          <Icon name="wallet" size={86} color="#E9B949" />
          <Icon name="sprout" size={56} color={colors.green} />
          <Icon name="chart-line" size={56} color="#C9964A" />
        </View>

        <Txt weight="semibold" size={12} color={colors.green} style={{ marginTop: 32, letterSpacing: 2 }}>
          UANG TERATUR, PIKIRAN TENANG
        </Txt>
        <Txt size={34} style={{ marginTop: 10, lineHeight: 42 }}>{'Atur uangmu.\nNikmati masa kuliah.'}</Txt>
        <Txt size={16} color={colors.muted} style={{ marginTop: 14, lineHeight: 25 }}>
          Dari jajan harian sampai tabungan impian. Catat, pahami, dan kelola uangmu dalam satu tempat.
        </Txt>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18 }}>
          <Icon name="check-circle-outline" size={20} color={colors.green} />
          <Txt size={13} color={colors.green}>Simpel untuk setiap hari. Siap untuk masa depan.</Txt>
        </View>

        <PrimaryButton label="Mulai sekarang" onPress={goRegister} style={{ marginTop: 32 }} />
        <Pressable onPress={goLogin} style={{ alignItems: 'center', marginTop: 18 }}>
          <Txt size={15}>Sudah punya akun?  <Txt weight="medium" size={15}>Masuk</Txt></Txt>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
