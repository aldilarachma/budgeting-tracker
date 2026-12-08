import type { IconName, TxType } from '../types';

export type Category = { key: string; icon: IconName; color: string };

// Ikon memakai MaterialCommunityIcons (@expo/vector-icons).
export const EXPENSE_CATEGORIES: Category[] = [
  { key: 'Makanan', icon: 'silverware-fork-knife', color: '#FFD166' },
  { key: 'Transport', icon: 'bus', color: '#8EA8B3' },
  { key: 'Belanja', icon: 'shopping-outline', color: '#B8ABD3' },
  { key: 'Tagihan', icon: 'receipt-text-outline', color: '#D9CBA8' },
  { key: 'Lainnya', icon: 'dots-horizontal', color: '#50826A' },
];

export const INCOME_CATEGORIES: Category[] = [
  { key: 'Uang saku', icon: 'arrow-bottom-left', color: '#4F8A6B' },
  { key: 'Proyek', icon: 'laptop', color: '#4F8A6B' },
  { key: 'Lainnya', icon: 'cash-plus', color: '#4F8A6B' },
];

export function getCategory(type: TxType, key: string): Category {
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  return list.find((c) => c.key === key) ?? list[list.length - 1];
}
