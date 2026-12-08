import type { ComponentProps } from 'react';
import type { MaterialCommunityIcons } from '@expo/vector-icons';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type TxType = 'income' | 'expense';

export type Transaction = {
  id: string;
  type: TxType;
  amount: number;
  category: string;
  note: string;
  /** ISO string (tanggal + jam transaksi) */
  date: string;
};
export type NewTransaction = Omit<Transaction, 'id'>;

export type Goal = {
  id: string;
  name: string;
  target: number;
  saved: number;
  /** ISO string, tanggal 1 pada bulan tenggat */
  deadline: string;
};
export type NewGoal = Omit<Goal, 'id' | 'saved'>;

export type Month = { year: number; month: number };

export type User = {
  id: string;
  name: string;
  email: string;
  notifications: boolean;
};
