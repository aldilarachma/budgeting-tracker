import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, TextInput, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useTransactions } from '../../context/TransactionContext';
import { colors, fonts } from '../../constants/appTheme';
import { EmptyState, IconButton, MonthSwitcher, Screen, TransactionRow, Txt } from '../../components/ui';
import type { Month, Transaction } from '../../types';
import { currentMonth, filterByMonth, formatDateLong, formatRupiah, formatSigned, groupByDay, sumByType } from '../../utils/format';

type Filter = 'all' | 'income' | 'expense';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'income', label: 'Pemasukan' },
  { key: 'expense', label: 'Pengeluaran' },
];

// Layar 7: Riwayat Transaksi
export default function Riwayat() {
  const { transactions, deleteTransaction } = useTransactions();
  const [month, setMonth] = useState<Month>(currentMonth());
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [newestFirst, setNewestFirst] = useState(true);

  const monthTx = useMemo(() => filterByMonth(transactions, month), [transactions, month]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return monthTx.filter(
      (t) => (filter === 'all' || t.type === filter) && (!q || `${t.note} ${t.category}`.toLowerCase().includes(q))
    );
  }, [monthTx, filter, query]);
  const groups = useMemo(() => groupByDay(visible, newestFirst ? 'desc' : 'asc'), [visible, newestFirst]);
  const income = sumByType(monthTx, 'income');
  const expense = sumByType(monthTx, 'expense');

  const confirmDelete = (tx: Transaction) =>
    Alert.alert('Hapus transaksi?', `"${tx.note || tx.category}" akan dihapus dari riwayat.`, [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => deleteTransaction(tx.id) },
    ]);

  const exportCsv = async () => {
    if (!visible.length) {
      Alert.alert('Tidak ada data', 'Belum ada transaksi untuk diekspor pada bulan ini.');
      return;
    }
    const rows = visible.map(
      (t) => `${formatDateLong(t.date)},${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'},${t.category},"${(t.note || '').replace(/"/g, '""')}",${t.amount}`
    );
    try {
      await Share.share({ message: ['Tanggal,Jenis,Kategori,Catatan,Nominal', ...rows].join('\n') });
    } catch {}
  };

  return (
    <Screen>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <Txt weight="bold" size={28}>Riwayat transaksi</Txt>
          <IconButton icon="download-outline" onPress={exportCsv} />
        </View>

        <View style={{ marginTop: 18 }}>
          <MonthSwitcher value={month} onChange={setMonth} />
        </View>

        {/* Pencarian + urutan */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 14 }}>
          <View style={{ flex: 1, height: 52, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 }}>
            <Icon name="magnify" size={22} color={colors.muted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Cari transaksi"
              placeholderTextColor={colors.muted}
              style={{ flex: 1, fontFamily: fonts.regular, fontSize: 15, color: colors.ink, paddingVertical: 0 }}
            />
          </View>
          <Pressable
            onPress={() => setNewestFirst((v) => !v)}
            style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: colors.yellowSoft, alignItems: 'center', justifyContent: 'center' }}
          >
            <Icon name={newestFirst ? 'sort-calendar-descending' : 'sort-calendar-ascending'} size={22} color={colors.ink} />
          </Pressable>
        </View>

        {/* Filter jenis */}
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={{ paddingHorizontal: 18, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? colors.yellow : colors.beige }}
              >
                <Txt size={13} weight={active ? 'semibold' : 'regular'} color={active ? colors.ink : colors.muted}>{f.label}</Txt>
              </Pressable>
            );
          })}
        </View>

        {/* Ringkasan bulan */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.beige, borderRadius: 20, padding: 18, marginTop: 16 }}>
          <View>
            <Txt size={13} color={colors.muted}>Pemasukan</Txt>
            <Txt weight="medium" size={18} color={colors.green} style={{ marginTop: 4 }}>+{formatRupiah(income)}</Txt>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Txt size={13} color={colors.muted}>Pengeluaran</Txt>
            <Txt weight="medium" size={18} color={colors.red} style={{ marginTop: 4 }}>−{formatRupiah(expense)}</Txt>
          </View>
        </View>

        {/* Daftar per tanggal */}
        {groups.length === 0 ? (
          <EmptyState
            icon="text-search"
            title={monthTx.length === 0 ? 'Belum ada transaksi bulan ini' : 'Tidak ada hasil'}
            subtitle={monthTx.length === 0 ? 'Tambahkan transaksi dari Beranda, atau pilih bulan lain.' : 'Coba ubah kata kunci atau filter.'}
          />
        ) : (
          groups.map((g) => (
            <View key={g.key} style={{ marginTop: 22 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                <Txt size={14}>{formatDateLong(g.date)}</Txt>
                <Txt size={13} color={colors.muted}>{formatSigned(g.total)}</Txt>
              </View>
              {g.items.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} meta="time" onLongPress={() => confirmDelete(tx)} />
              ))}
            </View>
          ))
        )}

        {visible.length > 0 ? (
          <>
            <Txt size={12} color={colors.muted} style={{ textAlign: 'center', marginTop: 24 }}>
              Semua {visible.length} transaksi telah ditampilkan
            </Txt>
            <Txt size={11} color={colors.muted} style={{ textAlign: 'center', marginTop: 4 }}>
              Tekan lama sebuah transaksi untuk menghapusnya.
            </Txt>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
