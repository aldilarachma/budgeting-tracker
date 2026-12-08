import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useTransactions } from '../../context/TransactionContext';
import { colors } from '../../constants/appTheme';
import { BottomSheet, EmptyState, PrimaryButton, Screen, TextField, Txt } from '../../components/ui';
import { ProgressBar } from '../../components/charts';
import type { Goal, Month } from '../../types';
import { currentMonth, formatDigits, formatPercent, formatRupiah, monthLabel, shiftMonth, totalBalance } from '../../utils/format';

const onlyDigits = (t: string): string => t.replace(/\D/g, '').replace(/^0+/, '').slice(0, 12);

// Layar 9: Target tabungan
export default function Target() {
  const { goals, transactions, addGoal, addFunds, deleteGoal } = useTransactions();
  const [fundGoal, setFundGoal] = useState<Goal | null>(null); // target yang sedang ditambah dananya
  const [fundDigits, setFundDigits] = useState('');
  const [fundError, setFundError] = useState('');
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [targetDigits, setTargetDigits] = useState('');
  const [deadline, setDeadline] = useState<Month>(shiftMonth(currentMonth(), 6));
  const [newError, setNewError] = useState('');

  const balance = totalBalance(transactions);
  const allocated = goals.reduce((s, g) => s + g.saved, 0);
  const available = balance - allocated;

  const goalMonth = (g: Goal): string => {
    const d = new Date(g.deadline);
    return monthLabel({ year: d.getFullYear(), month: d.getMonth() });
  };

  const openFund = (g: Goal) => { setFundGoal(g); setFundDigits(''); setFundError(''); };
  const submitFund = () => {
    if (!fundGoal) return;
    const amount = Number(fundDigits || 0);
    const remaining = fundGoal.target - fundGoal.saved;
    if (!amount) return setFundError('Masukkan nominal lebih dari 0.');
    if (amount > available) return setFundError(`Saldo yang belum dialokasikan hanya ${formatRupiah(Math.max(available, 0))}.`);
    if (amount > remaining) return setFundError(`Sisa target hanya ${formatRupiah(remaining)}.`);
    addFunds(fundGoal.id, amount);
    setFundGoal(null);
  };

  const openNew = () => { setName(''); setTargetDigits(''); setDeadline(shiftMonth(currentMonth(), 6)); setNewError(''); setNewOpen(true); };
  const submitNew = () => {
    const target = Number(targetDigits || 0);
    if (!name.trim()) return setNewError('Beri nama untuk targetmu.');
    if (!target) return setNewError('Masukkan nominal target lebih dari 0.');
    addGoal({ name: name.trim(), target, deadline: new Date(deadline.year, deadline.month, 1).toISOString() });
    setNewOpen(false);
  };

  const goalMenu = (g: Goal) =>
    Alert.alert(g.name, undefined, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus target', style: 'destructive',
        onPress: () => Alert.alert('Hapus target?', 'Dana yang sudah dialokasikan kembali menjadi saldo bebas.', [
          { text: 'Batal', style: 'cancel' },
          { text: 'Hapus', style: 'destructive', onPress: () => deleteGoal(g.id) },
        ]),
      },
    ]);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <Txt weight="bold" size={28} style={{ marginTop: 6 }}>Mimpi jadi rencana.</Txt>
        <Txt size={14} color={colors.muted} style={{ marginTop: 4, marginBottom: 20 }}>Sedikit demi sedikit, makin dekat.</Txt>

        <View style={{ backgroundColor: colors.yellow, borderRadius: 28, padding: 22 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Txt size={15}>Total dana dialokasikan</Txt>
            <Icon name="sprout-outline" size={26} color={colors.ink} />
          </View>
          <Txt size={38} style={{ marginTop: 10 }} numberOfLines={1} adjustsFontSizeToFit>{formatRupiah(allocated)}</Txt>
          <Txt size={13} style={{ marginTop: 12 }}>
            Bagian dari saldo {formatRupiah(balance)} · {goals.length} target aktif
          </Txt>
        </View>

        {goals.length === 0 ? (
          <EmptyState icon="flag-outline" title="Belum ada target" subtitle="Buat target pertamamu, misalnya dana darurat atau liburan." />
        ) : (
          goals.map((g) => {
            const pct = g.target ? (g.saved / g.target) * 100 : 0;
            return (
              <View key={g.id} style={{ backgroundColor: colors.surface, borderRadius: 26, borderWidth: 1, borderColor: colors.border, padding: 18, marginTop: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 52, height: 52, borderRadius: 17, backgroundColor: colors.yellowSoft, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="flag-checkered" size={26} color={colors.ink} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Txt size={17} numberOfLines={1}>{g.name}</Txt>
                    <Txt size={13} color={colors.muted} style={{ marginTop: 2 }}>Target · {goalMonth(g)}</Txt>
                  </View>
                  <Pressable hitSlop={12} onPress={() => goalMenu(g)}>
                    <Icon name="dots-horizontal" size={24} color={colors.muted} />
                  </Pressable>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 18 }}>
                  <Txt size={26}>{formatRupiah(g.saved)}</Txt>
                  <Txt size={13} color={colors.muted} style={{ marginBottom: 4 }}>dari {formatRupiah(g.target)}</Txt>
                </View>
                <View style={{ marginTop: 12 }}>
                  <ProgressBar percent={pct} color={colors.yellow} />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                  <Txt size={13} weight="medium" color={colors.green}>{formatPercent(pct)} tercapai</Txt>
                  <Pressable hitSlop={10} onPress={() => openFund(g)}>
                    <Txt size={13} weight="medium">+ Tambah dana</Txt>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}

        <Pressable
          onPress={openNew}
          style={{ height: 58, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 24 }}
        >
          <Txt size={16}>Buat target baru</Txt>
          <Icon name="plus" size={20} color={colors.ink} />
        </Pressable>
        <Txt size={12} color={colors.muted} style={{ textAlign: 'center', marginTop: 12 }}>Setiap rupiah adalah langkah menuju impianmu.</Txt>
      </ScrollView>

      {/* Tambah dana */}
      <BottomSheet visible={!!fundGoal} onClose={() => setFundGoal(null)} title={fundGoal ? `Tambah dana · ${fundGoal.name}` : ''}>
        <TextField
          label="Nominal (Rp)" icon="cash" keyboardType="number-pad" placeholder="0"
          value={formatDigits(fundDigits)}
          onChangeText={(t) => { setFundDigits(onlyDigits(t)); setFundError(''); }}
          error={fundError}
        />
        <PrimaryButton label="Simpan dana" icon="check" onPress={submitFund} />
      </BottomSheet>

      {/* Target baru */}
      <BottomSheet visible={newOpen} onClose={() => setNewOpen(false)} title="Buat target baru">
        <TextField label="Nama target" icon="flag-outline" placeholder="Contoh: Laptop baru" value={name} onChangeText={(t) => { setName(t); setNewError(''); }} />
        <TextField
          label="Nominal target (Rp)" icon="cash" keyboardType="number-pad" placeholder="0"
          value={formatDigits(targetDigits)}
          onChangeText={(t) => { setTargetDigits(onlyDigits(t)); setNewError(''); }}
        />
        <Txt weight="semibold" style={{ marginBottom: 8 }}>Tenggat</Txt>
        <View style={{ height: 56, borderRadius: 22, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, marginBottom: 16 }}>
          <Pressable hitSlop={12} onPress={() => setDeadline((d) => shiftMonth(d, -1))}>
            <Icon name="chevron-left" size={26} color={colors.muted} />
          </Pressable>
          <Txt size={16}>{monthLabel(deadline)}</Txt>
          <Pressable hitSlop={12} onPress={() => setDeadline((d) => shiftMonth(d, 1))}>
            <Icon name="chevron-right" size={26} color={colors.muted} />
          </Pressable>
        </View>
        {newError ? <Txt size={13} color={colors.red} style={{ marginBottom: 12 }}>{newError}</Txt> : null}
        <PrimaryButton label="Buat target" icon="check" onPress={submitNew} />
      </BottomSheet>
    </Screen>
  );
}
