import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useTransactions } from '../context/TransactionContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import { colors, fonts, radius } from '../constants/appTheme';
import { IconButton, PrimaryButton, Screen, Txt } from '../components/ui';
import type { IconName, TxType } from '../types';
import { formatDateLong, formatDigits } from '../utils/format';

const TYPE_OPTIONS: { key: TxType; label: string; icon: IconName }[] = [
  { key: 'income', label: 'Pemasukan', icon: 'arrow-bottom-left' },
  { key: 'expense', label: 'Pengeluaran', icon: 'arrow-top-right' },
];

// Layar 6: Form Tambah Transaksi
export default function TambahTransaksi() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { addTransaction } = useTransactions();

  const [type, setType] = useState<TxType>('expense');
  const [digits, setDigits] = useState('');
  const [category, setCategory] = useState('Makanan');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [error, setError] = useState('');

  const cats = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const cardWidth = (width - 40 - 20) / 3;
  const amount = Number(digits || 0);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/beranda'));

  const switchType = (t: TxType) => {
    setType(t);
    setCategory((t === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES)[0].key);
    setError('');
  };

  const onDateChange = (e: DateTimePickerEvent, d?: Date) => {
    if (Platform.OS !== 'ios') setShowPicker(false);
    if (e.type !== 'dismissed' && d) setDate(d);
  };

  const save = () => {
    if (!amount) return setError('Masukkan nominal lebih dari 0.');
    if (!category) return setError('Pilih salah satu kategori.');
    const now = new Date();
    const when = new Date(date.getFullYear(), date.getMonth(), date.getDate(), now.getHours(), now.getMinutes());
    addTransaction({ type, amount, category, note: note.trim() || category, date: when.toISOString() });
    close();
  };

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 28 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <IconButton icon="arrow-left" onPress={close} />
            <Txt weight="bold" size={26}>Tambah transaksi</Txt>
          </View>

          {/* Toggle jenis transaksi */}
          <View style={{ flexDirection: 'row', backgroundColor: colors.beige, borderRadius: 20, padding: 5, marginTop: 22 }}>
            {TYPE_OPTIONS.map((opt) => {
              const active = type === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => switchType(opt.key)}
                  style={{ flex: 1, height: 46, borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: active ? colors.yellow : 'transparent' }}
                >
                  <Icon name={opt.icon} size={18} color={colors.ink} />
                  <Txt weight="semibold" size={15}>{opt.label}</Txt>
                </Pressable>
              );
            })}
          </View>

          {/* Nominal */}
          <Txt size={14} color={colors.muted} style={{ textAlign: 'center', marginTop: 36 }}>
            {type === 'expense' ? 'Berapa pengeluaranmu?' : 'Berapa pemasukanmu?'}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 10 }}>
            <Txt size={22} color={colors.muted} style={{ marginRight: 10, marginTop: 8 }}>Rp</Txt>
            <TextInput
              value={formatDigits(digits)}
              onChangeText={(t) => { setDigits(t.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12)); setError(''); }}
              placeholder="0"
              placeholderTextColor="#CFCABF"
              keyboardType="number-pad"
              style={{ fontFamily: fonts.regular, fontSize: 48, color: colors.ink, minWidth: 120, textAlign: 'center', paddingVertical: 0 }}
            />
          </View>

          {/* Kategori */}
          <Txt weight="semibold" size={15} style={{ marginTop: 32, marginBottom: 12 }}>Kategori</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {cats.map((c) => {
              const active = category === c.key;
              return (
                <Pressable
                  key={c.key}
                  onPress={() => { setCategory(c.key); setError(''); }}
                  style={{
                    width: cardWidth, height: 84, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 8,
                    borderWidth: active ? 1.5 : 1, borderColor: active ? colors.yellow : colors.border,
                    backgroundColor: active ? colors.yellowSoft : colors.surface,
                  }}
                >
                  <Icon name={c.icon} size={26} color={colors.ink} />
                  <Txt weight={active ? 'semibold' : 'medium'} size={13}>{c.key}</Txt>
                </Pressable>
              );
            })}
          </View>

          {/* Catatan */}
          <Txt weight="semibold" size={15} style={{ marginTop: 26, marginBottom: 10 }}>Catatan</Txt>
          <View style={{ height: 56, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 }}>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Contoh: Makan di kantin"
              placeholderTextColor="#B5B1A8"
              style={{ flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, paddingVertical: 0 }}
            />
            <Icon name="pencil-outline" size={22} color={colors.muted} />
          </View>

          {/* Tanggal */}
          <Txt weight="semibold" size={15} style={{ marginTop: 22, marginBottom: 10 }}>Tanggal</Txt>
          <Pressable
            onPress={() => setShowPicker((s) => !s)}
            style={{ height: 56, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 }}
          >
            <Txt size={16}>{formatDateLong(date)}</Txt>
            <Icon name="calendar-month-outline" size={22} color={colors.muted} />
          </Pressable>
          {showPicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              themeVariant="light"
              onChange={onDateChange}
            />
          )}

          {error ? <Txt size={13} color={colors.red} style={{ marginTop: 16 }}>{error}</Txt> : null}
          <PrimaryButton label="Simpan" icon="check" onPress={save} style={{ marginTop: 24 }} />
          <Txt size={12} color={colors.muted} style={{ textAlign: 'center', marginTop: 12 }}>
            Transaksi akan ditambahkan ke riwayatmu.
          </Txt>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
