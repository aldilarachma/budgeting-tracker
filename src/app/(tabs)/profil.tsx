import React, { useState, type ReactNode } from 'react';
import { Alert, Pressable, ScrollView, Switch, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTransactions } from '../../context/TransactionContext';
import { colors, radius } from '../../constants/appTheme';
import { BottomSheet, PrimaryButton, Screen, TextField, Txt } from '../../components/ui';
import type { IconName } from '../../types';

type RowProps = {
  icon: IconName;
  label: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
};

function Row({ icon, label, value, onPress, right }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, height: 64, gap: 16 }}
    >
      <Icon name={icon} size={24} color={colors.muted} />
      <Txt size={16} style={{ flex: 1 }}>{label}</Txt>
      {value ? <Txt size={13} color={colors.muted}>{value}</Txt> : null}
      {right ?? (onPress ? <Icon name="chevron-right" size={22} color={colors.muted} /> : null)}
    </Pressable>
  );
}

function Group({ children }: { children: ReactNode }) {
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: 26, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}>
      {children}
    </View>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <Txt weight="medium" size={12} color={colors.muted} style={{ letterSpacing: 2, marginTop: 26, marginBottom: 10 }}>
      {children}
    </Txt>
  );
}

// Layar 10: Profil & pengaturan
export default function Profil() {
  const { user, logout, updateProfile } = useAuth();
  const { transactions, loadDemoData, clearAll } = useTransactions();
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState('');

  const saveName = async () => {
    if (!name.trim()) {
      setNameError('Nama tidak boleh kosong.');
      return;
    }
    await updateProfile({ name: name.trim() });
    setEditOpen(false);
  };

  const confirmLogout = () =>
    Alert.alert('Keluar dari akun?', 'Data transaksimu tetap tersimpan di perangkat ini.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => { void logout(); } },
    ]);

  const confirmDemo = () =>
    Alert.alert(
      'Isi data contoh?',
      transactions.length ? 'Transaksi dan target yang ada akan diganti dengan data contoh.' : 'Aplikasi akan diisi transaksi dan target contoh untuk mencoba fitur.',
      [{ text: 'Batal', style: 'cancel' }, { text: 'Isi data', onPress: loadDemoData }]
    );
  const confirmClear = () =>
    Alert.alert('Hapus semua data?', 'Seluruh transaksi dan target akan dihapus permanen dari perangkat ini.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus semua', style: 'destructive', onPress: clearAll },
    ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <Txt weight="bold" size={28} style={{ marginTop: 6 }}>Profil</Txt>

        <View style={{ alignItems: 'center', marginTop: 20 }}>
          <View style={{ width: 96, height: 96, borderRadius: 32, backgroundColor: colors.yellowSoft, borderWidth: 1.5, borderColor: colors.yellow, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={44}>{(user?.name ?? '?').charAt(0).toUpperCase()}</Txt>
          </View>
          <Txt weight="bold" size={24} style={{ marginTop: 14 }}>{user?.name}</Txt>
          <Txt size={14} color={colors.muted} style={{ marginTop: 4 }}>{user?.email}</Txt>
          <Pressable
            onPress={() => { setName(user?.name ?? ''); setNameError(''); setEditOpen(true); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 20, height: 40, marginTop: 14, backgroundColor: colors.surface }}
          >
            <Icon name="pencil-outline" size={16} color={colors.ink} />
            <Txt weight="semibold" size={13}>Edit profil</Txt>
          </Pressable>
        </View>

        <SectionLabel>PENGATURAN APLIKASI</SectionLabel>
        <Group>
          <Row
            icon="bell-outline" label="Notifikasi"
            right={
              <Switch
                value={user?.notifications !== false}
                onValueChange={(v) => { void updateProfile({ notifications: v }); }}
                trackColor={{ true: colors.yellow, false: colors.border }}
                thumbColor="#fff"
              />
            }
          />
          <Row icon="cash-multiple" label="Mata uang" value="Rupiah (Rp)" onPress={() => Alert.alert('Mata uang', 'Saat ini aplikasi hanya mendukung Rupiah (Rp).')} />
          <Row icon="translate" label="Bahasa" value="Indonesia" onPress={() => Alert.alert('Bahasa', 'Saat ini aplikasi hanya tersedia dalam Bahasa Indonesia.')} />
          <Row icon="shield-check-outline" label="Keamanan akun" onPress={() => Alert.alert('Keamanan akun', 'Datamu tersimpan hanya di perangkat ini dan terhubung ke akun yang sedang login.')} />
        </Group>

        <SectionLabel>DATA</SectionLabel>
        <Group>
          <Row icon="database-plus-outline" label="Isi data contoh" onPress={confirmDemo} />
          <Row icon="trash-can-outline" label="Hapus semua data" onPress={confirmClear} />
        </Group>

        <SectionLabel>BUTUH BANTUAN?</SectionLabel>
        <Group>
          <Row icon="help-circle-outline" label="Pusat bantuan" onPress={() => Alert.alert('Pusat bantuan', 'Catat transaksi lewat tombol Tambah di Beranda. Tekan lama transaksi di Riwayat untuk menghapusnya.')} />
          <Row icon="information-outline" label="Tentang aplikasi" value="Versi 1.0.0" onPress={() => Alert.alert('Budgeting Tracker', 'Versi 1.0.0\nAplikasi pencatat keuangan pribadi untuk mahasiswa.')} />
        </Group>

        <Pressable
          onPress={confirmLogout}
          style={{ height: 58, borderRadius: 22, backgroundColor: colors.redSoft, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 24 }}
        >
          <Icon name="logout" size={20} color={colors.red} />
          <Txt size={16} color={colors.red}>Keluar</Txt>
        </Pressable>
      </ScrollView>

      <BottomSheet visible={editOpen} onClose={() => setEditOpen(false)} title="Edit profil">
        <TextField label="Nama" icon="account-outline" value={name} onChangeText={(t) => { setName(t); setNameError(''); }} error={nameError} />
        <PrimaryButton label="Simpan" icon="check" onPress={saveName} />
      </BottomSheet>
    </Screen>
  );
}
