import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useTransactions } from '../../context/TransactionContext';
import { getCategory } from '../../constants/categories';
import { colors } from '../../constants/appTheme';
import { EmptyState, MonthSwitcher, Screen, Txt } from '../../components/ui';
import { DonutChart, ProgressBar } from '../../components/charts';
import type { Month } from '../../types';
import { categoryBreakdown, currentMonth, filterByMonth, formatRupiah, sumByType } from '../../utils/format';

type Tip = { title: string; body: string };

const TIPS: Record<string, Tip> = {
  Makanan: { title: 'Jajan boleh, tetap terencana.', body: 'Coba siapkan bekal untuk lebih hemat.' },
  Transport: { title: 'Perjalanan bisa lebih hemat.', body: 'Coba gabungkan rute atau pilih transportasi umum.' },
  Belanja: { title: 'Belanja dengan daftar.', body: 'Catat kebutuhan dulu supaya tidak membeli yang tidak perlu.' },
  Tagihan: { title: 'Cek tagihan rutinmu.', body: 'Tinjau langganan yang jarang dipakai.' },
  Lainnya: { title: 'Pantau pengeluaran kecil.', body: 'Beri kategori yang lebih jelas agar mudah dilacak.' },
};

// Layar 8: Analisis pengeluaran per kategori
export default function Analisis() {
  const { transactions } = useTransactions();
  const [month, setMonth] = useState<Month>(currentMonth());

  const monthTx = useMemo(() => filterByMonth(transactions, month), [transactions, month]);
  const breakdown = useMemo(() => categoryBreakdown(monthTx), [monthTx]);
  const expense = sumByType(monthTx, 'expense');
  const income = sumByType(monthTx, 'income');
  const ratio = income > 0 ? Math.round((expense / income) * 100) : null;
  const top = breakdown[0];
  const tip = top ? (TIPS[top.category] ?? TIPS.Lainnya) : null;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <Txt weight="bold" size={28} style={{ marginTop: 6 }}>Ke mana uangmu?</Txt>
        <Txt size={14} color={colors.muted} style={{ marginTop: 4, marginBottom: 20 }}>Kenali pola, ambil kendali.</Txt>

        <MonthSwitcher value={month} onChange={setMonth} />

        <View style={{ backgroundColor: colors.surface, borderRadius: 28, borderWidth: 1, borderColor: colors.border, paddingVertical: 24, alignItems: 'center', marginTop: 16 }}>
          <DonutChart
            segments={breakdown.map((b) => ({ key: b.category, value: b.amount, color: getCategory('expense', b.category).color }))}
          >
            <Txt size={13} color={colors.muted}>Total pengeluaran</Txt>
            <Txt size={24} style={{ marginTop: 4 }}>{formatRupiah(expense)}</Txt>
          </DonutChart>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18 }}>
            <Icon name="wallet-outline" size={18} color={colors.green} />
            <Txt size={13} color={colors.green}>
              {ratio === null ? 'Belum ada pemasukan bulan ini' : `${ratio}% dari pemasukan bulan ini`}
            </Txt>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 10 }}>
          <Txt size={18}>Rincian pengeluaran</Txt>
          <Txt size={13} color={colors.muted}>{breakdown.length} kategori</Txt>
        </View>

        {breakdown.length === 0 ? (
          <EmptyState icon="chart-donut" title="Belum ada pengeluaran" subtitle="Catat pengeluaran di bulan ini untuk melihat polanya." />
        ) : (
          breakdown.map((b) => {
            const color = getCategory('expense', b.category).color;
            return (
              <View key={b.category} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
                <View style={{ width: 16, height: 16, borderRadius: 5, backgroundColor: color, marginRight: 14 }} />
                <View style={{ flex: 1 }}>
                  <Txt weight="medium" size={16}>{b.category}</Txt>
                  <View style={{ marginTop: 8 }}>
                    <ProgressBar percent={b.percent} color={color} height={6} />
                  </View>
                </View>
                <Txt weight="semibold" size={14} style={{ marginLeft: 14 }}>{formatRupiah(b.amount)}</Txt>
                <Txt size={13} color={colors.muted} style={{ width: 42, textAlign: 'right' }}>{Math.round(b.percent)}%</Txt>
              </View>
            );
          })
        )}

        {top && tip ? (
          <View style={{ flexDirection: 'row', gap: 14, backgroundColor: colors.yellowSoft, borderRadius: 22, padding: 18, marginTop: 20 }}>
            <Icon name="lightbulb-outline" size={26} color={colors.ink} />
            <View style={{ flex: 1 }}>
              <Txt weight="semibold" size={15}>{tip.title}</Txt>
              <Txt size={13} color={colors.muted} style={{ marginTop: 4, lineHeight: 20 }}>
                {top.category} menyumbang {Math.round(top.percent)}% pengeluaran. {tip.body}
              </Txt>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
