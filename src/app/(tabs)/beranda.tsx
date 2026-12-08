import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useTransactions } from '../../context/TransactionContext';
import { colors } from '../../constants/appTheme';
import { EmptyState, IconButton, MonthPickerModal, Screen, TransactionRow, Txt } from '../../components/ui';
import { WeeklyBars } from '../../components/charts';
import type { Month } from '../../types';
import { currentMonth, filterByMonth, formatRupiah, monthLabel, sumByType, totalBalance, weeklyExpenses } from '../../utils/format';

// Layar 5: Dashboard / Beranda
export default function Beranda() {
  const router = useRouter();
  const { user } = useAuth();
  const { transactions } = useTransactions();
  const [month, setMonth] = useState<Month>(currentMonth());
  const [picker, setPicker] = useState(false);

  const monthTx = useMemo(() => filterByMonth(transactions, month), [transactions, month]);
  const balance = useMemo(() => totalBalance(transactions), [transactions]);
  const income = sumByType(monthTx, 'income');
  const expense = sumByType(monthTx, 'expense');
  const weekly = useMemo(() => weeklyExpenses(monthTx, month), [monthTx, month]);
  const recent = useMemo(
    () => [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3),
    [transactions]
  );
  const firstName = (user?.name ?? '').split(' ')[0];

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <View>
            <Txt weight="bold" size={28}>Hi, {firstName}!</Txt>
            <Txt size={14} color={colors.muted} style={{ marginTop: 4 }}>Yuk, buat uangmu lebih bermakna.</Txt>
          </View>
          <IconButton icon="bell-outline" onPress={() => Alert.alert('Notifikasi', 'Belum ada notifikasi baru.')} />
        </View>

        {/* Kartu saldo */}
        <View style={{ backgroundColor: colors.yellow, borderRadius: 28, padding: 22, marginTop: 22 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Txt size={15}>Total saldo</Txt>
              <Txt weight="bold" size={36} numberOfLines={1} adjustsFontSizeToFit style={{ marginTop: 6 }}>
                {formatRupiah(balance)}
              </Txt>
            </View>
            <Pressable onPress={() => router.push('/tambah-transaksi')} style={{ alignItems: 'center', marginLeft: 12 }}>
              <View style={{ width: 56, height: 56, borderRadius: 18, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="plus" size={28} color={colors.yellow} />
              </View>
              <Txt weight="semibold" size={12} style={{ marginTop: 6 }}>Tambah</Txt>
            </Pressable>
          </View>
          <View style={{ height: 1, backgroundColor: 'rgba(43,45,66,0.15)', marginVertical: 18 }} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Icon name="arrow-bottom-left" size={22} color={colors.green} />
              <View>
                <Txt size={13}>Pemasukan</Txt>
                <Txt size={16} style={{ marginTop: 2 }}>{formatRupiah(income)}</Txt>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Icon name="arrow-top-right" size={22} color={colors.red} />
              <View>
                <Txt size={13}>Pengeluaran</Txt>
                <Txt size={16} style={{ marginTop: 2 }}>{formatRupiah(expense)}</Txt>
              </View>
            </View>
          </View>
        </View>

        {/* Grafik pengeluaran mingguan */}
        <View style={{ backgroundColor: colors.surface, borderRadius: 28, borderWidth: 1, borderColor: colors.border, padding: 18, marginTop: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Txt size={18}>Pengeluaran</Txt>
            <Pressable onPress={() => setPicker(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Txt size={13} color={colors.muted}>{monthLabel(month)}</Txt>
              <Icon name="chevron-down" size={18} color={colors.ink} />
            </Pressable>
          </View>
          <WeeklyBars data={weekly} />
        </View>

        {/* Transaksi terakhir */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 6 }}>
          <Txt size={19}>Transaksi terakhir</Txt>
          <Pressable onPress={() => router.push('/riwayat')}>
            <Txt weight="semibold" size={14}>Lihat semua →</Txt>
          </Pressable>
        </View>
        {recent.length === 0 ? (
          <EmptyState icon="wallet-outline" title="Belum ada transaksi" subtitle="Ketuk tombol Tambah untuk mencatat pemasukan atau pengeluaran pertamamu." />
        ) : (
          recent.map((tx) => <TransactionRow key={tx.id} tx={tx} meta="date" />)
        )}
      </ScrollView>
      <MonthPickerModal visible={picker} value={month} onSelect={setMonth} onClose={() => setPicker(false)} />
    </Screen>
  );
}
