import type { Month, Transaction, TxType } from '../types';

export const MONTHS: string[] = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const MONTHS_SHORT: string[] = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const pad = (n: number): string => String(n).padStart(2, '0');
type DateInput = string | number | Date;

// ---------- Uang ----------
export const groupThousands = (n: number | string): string =>
  String(Math.round(Math.abs(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const formatRupiah = (n: number): string => `${n < 0 ? '−' : ''}Rp${groupThousands(n)}`;
export const formatSigned = (n: number): string => `${n < 0 ? '−' : '+'}Rp${groupThousands(n)}`;
export const formatTxAmount = (tx: Transaction): string => `${tx.type === 'income' ? '+' : '−'}Rp${groupThousands(tx.amount)}`;
export const formatDigits = (digits: string): string => (digits ? groupThousands(Number(digits)) : '');

export function formatShort(n: number): string {
  if (!n) return '0';
  if (n >= 1000000) return `${String(Math.round(n / 100000) / 10).replace('.', ',')} jt`;
  return `${Math.round(n / 1000)} rb`;
}
export const formatPercent = (p: number): string => `${String(Math.round(p * 10) / 10).replace('.', ',')}%`;

// ---------- Tanggal ----------
export const formatDateLong = (d: DateInput): string => {
  const x = new Date(d);
  return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`;
};
export const formatDayShort = (d: DateInput): string => {
  const x = new Date(d);
  return `${x.getDate()} ${MONTHS_SHORT[x.getMonth()]}`;
};
export const formatTime = (d: DateInput): string => {
  const x = new Date(d);
  return `${pad(x.getHours())}.${pad(x.getMinutes())}`;
};
export const monthLabel = ({ year, month }: Month): string => `${MONTHS[month]} ${year}`;
export const currentMonth = (): Month => {
  const n = new Date();
  return { year: n.getFullYear(), month: n.getMonth() };
};
export const shiftMonth = ({ year, month }: Month, delta: number): Month => {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
};
export const recentMonths = (count = 12): Month[] => {
  const c = currentMonth();
  return Array.from({ length: count }, (_, i) => shiftMonth(c, -i));
};
export const sameMonth = (a: Month, b: Month): boolean => a.year === b.year && a.month === b.month;

// ---------- Agregasi (semua diturunkan dari array transaksi) ----------
export function filterByMonth(txs: Transaction[], { year, month }: Month): Transaction[] {
  return txs.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === year && d.getMonth() === month;
  });
}
export const sumByType = (txs: Transaction[], type: TxType): number =>
  txs.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0);
export const totalBalance = (txs: Transaction[]): number => sumByType(txs, 'income') - sumByType(txs, 'expense');

export type WeekBucket = { label: string; value: number };

// txs harus sudah difilter per bulan
export function weeklyExpenses(txs: Transaction[], { year, month }: Month): WeekBucket[] {
  const last = new Date(year, month + 1, 0).getDate();
  const ranges: [number, number][] = [[1, 7], [8, 14], [15, 21], [22, last]];
  return ranges.map(([a, b]) => {
    let value = 0;
    txs.forEach((t) => {
      const day = new Date(t.date).getDate();
      if (t.type === 'expense' && day >= a && day <= b) value += t.amount;
    });
    return { label: `${a}–${b}`, value };
  });
}

export type CategoryTotal = { category: string; amount: number; percent: number };

export function categoryBreakdown(txs: Transaction[]): CategoryTotal[] {
  const expenses = txs.filter((t) => t.type === 'expense');
  const total = expenses.reduce((s, t) => s + t.amount, 0);
  const map: Record<string, number> = {};
  expenses.forEach((t) => {
    map[t.category] = (map[t.category] ?? 0) + t.amount;
  });
  return Object.entries(map)
    .map(([category, amount]) => ({ category, amount, percent: total ? (amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);
}

export type DayGroup = { key: string; date: string; total: number; items: Transaction[] };

export function groupByDay(txs: Transaction[], order: 'asc' | 'desc' = 'desc'): DayGroup[] {
  const sorted = [...txs].sort((a, b) => {
    const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
    return order === 'desc' ? -diff : diff;
  });
  const map = new Map<string, DayGroup>();
  sorted.forEach((t) => {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    let g = map.get(key);
    if (!g) {
      g = { key, date: t.date, total: 0, items: [] };
      map.set(key, g);
    }
    g.items.push(t);
    g.total += t.type === 'income' ? t.amount : -t.amount;
  });
  return [...map.values()];
}
