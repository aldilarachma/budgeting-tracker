import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { isValidEmail, useAuth } from '../context/AuthContext';
import { colors } from '../constants/appTheme';
import { BrandMark, PrimaryButton, Screen, TextField, Txt } from '../components/ui';

type LoginErrors = { email?: string; password?: string; form?: string };

export default function Login() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: LoginErrors = {};
    if (!isValidEmail(email)) e.email = 'Masukkan email yang valid.';
    if (!password) e.password = 'Password tidak boleh kosong.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await login({ email, password });
    setBusy(false);
    if (!res.ok) setErrors({ form: res.error });
    // jika sukses, AuthGate di _layout otomatis memindahkan ke tab utama
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, paddingBottom: 32 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 }}>
            <BrandMark size={44} />
            <Txt weight="bold" size={16}>Budgeting Tracker</Txt>
          </View>

          <Txt size={34} style={{ marginTop: 44, lineHeight: 42 }}>{'Senang melihatmu\nkembali.'}</Txt>
          <Txt size={16} color={colors.muted} style={{ marginTop: 12, lineHeight: 24, marginBottom: 32 }}>
            Masuk dan lanjutkan langkah kecilmu menuju keuangan yang lebih baik.
          </Txt>

          <TextField
            label="Email" icon="email-outline" value={email} onChangeText={setEmail}
            placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            error={errors.email}
          />
          <TextField
            label="Password" secure value={password} onChangeText={setPassword}
            placeholder="Password" autoCapitalize="none" error={errors.password}
            style={{ marginBottom: 8 }}
          />
          <Pressable
            style={{ alignSelf: 'flex-end', marginBottom: 20 }}
            onPress={() =>
              Alert.alert(
                'Lupa password?',
                'Data akunmu tersimpan di perangkat ini saja, jadi password tidak bisa direset lewat email. Buat akun baru dengan email lain, atau hapus data aplikasi untuk memulai ulang.'
              )
            }
          >
            <Txt weight="semibold" size={14}>Lupa password?</Txt>
          </Pressable>

          {errors.form ? <Txt size={13} color={colors.red} style={{ marginBottom: 12 }}>{errors.form}</Txt> : null}
          <PrimaryButton label={busy ? 'Memproses...' : 'Masuk'} onPress={submit} disabled={busy} />

          <Pressable onPress={() => router.replace('/register')} style={{ alignItems: 'center', marginTop: 28 }}>
            <Txt size={14} color={colors.muted}>
              Belum punya akun?  <Txt weight="semibold" size={14} style={{ textDecorationLine: 'underline' }}>Daftar sekarang</Txt>
            </Txt>
          </Pressable>

          <View style={{ backgroundColor: colors.beige, borderRadius: 24, padding: 20, marginTop: 56 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="shield-check-outline" size={22} color={colors.green} />
              <Txt weight="semibold" size={15}>Ruang aman untuk uangmu</Txt>
            </View>
            <Txt size={14} color={colors.muted} style={{ marginTop: 8, lineHeight: 21 }}>
              Data keuanganmu bersifat pribadi dan hanya dapat diakses olehmu.
            </Txt>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
