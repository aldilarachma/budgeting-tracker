import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { isValidEmail, isValidPassword, useAuth } from '../context/AuthContext';
import { colors } from '../constants/appTheme';
import { BrandMark, PrimaryButton, Screen, TextField, Txt } from '../components/ui';

type RegisterErrors = { name?: string; email?: string; password?: string };

export default function Register() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [busy, setBusy] = useState(false);

  const passOk = isValidPassword(password);
  const firstName = name.trim().split(' ')[0];
  const hintColor = passOk ? colors.green : errors.password ? colors.red : colors.muted;

  const submit = async () => {
    const e: RegisterErrors = {};
    if (!name.trim()) e.name = 'Nama tidak boleh kosong.';
    if (!isValidEmail(email)) e.email = 'Masukkan email yang valid.';
    if (!passOk) e.password = 'Minimal 8 karakter, kombinasi huruf dan angka.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    const res = await register({ name, email, password });
    setBusy(false);
    if (!res.ok) setErrors({ email: res.error });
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

          <Txt size={34} style={{ marginTop: 40, lineHeight: 42 }}>
            {firstName ? `Awal baik untuk\nuangmu, ${firstName}.` : 'Awal baik untuk\nuangmu.'}
          </Txt>
          <Txt size={16} color={colors.muted} style={{ marginTop: 12, lineHeight: 24, marginBottom: 28 }}>
            Buat akun dan mulai kebiasaan finansial yang lebih sehat hari ini.
          </Txt>

          <TextField label="Nama" icon="account-outline" value={name} onChangeText={setName} placeholder="Nama panggilanmu" error={errors.name} />
          <TextField
            label="Email" icon="email-outline" value={email} onChangeText={setEmail}
            placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            error={errors.email}
          />
          <TextField label="Password" secure value={password} onChangeText={setPassword} placeholder="Buat password" autoCapitalize="none" style={{ marginBottom: 10 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <Icon name={passOk ? 'check-circle-outline' : 'circle-outline'} size={18} color={hintColor} />
            <Txt size={13} color={hintColor}>Minimal 8 karakter, huruf dan angka</Txt>
          </View>

          <Txt size={13} color={colors.muted} style={{ lineHeight: 20, marginBottom: 20 }}>
            Dengan mendaftar, kamu menyetujui <Txt size={13} style={{ textDecorationLine: 'underline' }}>Syarat & Ketentuan</Txt> serta{' '}
            <Txt size={13} style={{ textDecorationLine: 'underline' }}>Kebijakan Privasi</Txt> kami.
          </Txt>

          <PrimaryButton label={busy ? 'Memproses...' : 'Daftar akun'} onPress={submit} disabled={busy} />

          <Pressable onPress={() => router.replace('/login')} style={{ alignItems: 'center', marginTop: 28 }}>
            <Txt size={14} color={colors.muted}>
              Sudah punya akun?  <Txt weight="semibold" size={14} style={{ textDecorationLine: 'underline' }}>Masuk</Txt>
            </Txt>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
