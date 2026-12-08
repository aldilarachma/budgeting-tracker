import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import type { Goal, NewGoal, NewTransaction, Transaction, TxType } from '../types';

type TransactionContextValue = {
  transactions: Transaction[];
  goals: Goal[];
  loading: boolean;
  addTransaction: (tx: NewTransaction) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (goal: NewGoal) => void;
  addFunds: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
  loadDemoData: () => void;
  clearAll: () => void;
};

const TxContext = createContext<TransactionContextValue | null>(null);

export function useTransactions(): TransactionContextValue {
  const ctx = useContext(TxContext);
  if (!ctx) throw new Error('useTransactions harus dipakai di dalam <TransactionProvider>');
  return ctx;
}

const txKey = (uid: string): string => `@bt/tx/${uid}`;
const goalKey = (uid: string): string => `@bt/goals/${uid}`;
const newId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

// Data contoh: bulan lalu (mengikuti desain Figma) + beberapa transaksi bulan ini.
function buildDemoData(): { transactions: Transaction[]; goals: Goal[] } {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const mk = (
    base: Date, day: number, h: number, m: number,
    type: TxType, amount: number, category: string, note: string
  ): Transaction => ({
    id: newId() + Math.random().toString(36).slice(2, 5),
    type,
    amount,
    category,
    note,
    date: new Date(base.getFullYear(), base.getMonth(), day, h, m).toISOString(),
  });
  const today = now.getDate();
  const cur = (d: number): number => Math.min(d, today);
  const transactions: Transaction[] = [
    mk(prev, 1, 9, 0, 'income', 2500000, 'Uang saku', 'Uang saku bulanan'),
    mk(prev, 1, 8, 45, 'income', 500000, 'Proyek', 'Proyek desain'),
    mk(prev, 1, 8, 30, 'expense', 150000, 'Makanan', 'Belanja bahan makan'),
    mk(prev, 1, 8, 0, 'expense', 120000, 'Lainnya', 'Cetak tugas kuliah'),
    mk(prev, 12, 16, 20, 'expense', 180000, 'Tagihan', 'Internet bulanan'),
    mk(prev, 12, 12, 0, 'expense', 150000, 'Makanan', 'Bekal mingguan'),
    mk(prev, 12, 8, 30, 'expense', 120000, 'Transport', 'Isi kartu transport'),
    mk(prev, 24, 12, 30, 'expense', 180000, 'Makanan', 'Makan di kantin'),
    mk(prev, 24, 8, 0, 'expense', 120000, 'Transport', 'Ojek ke kampus'),
    mk(prev, 24, 7, 45, 'expense', 180000, 'Belanja', 'Buku kuliah'),
    mk(now, cur(1), 9, 0, 'income', 2500000, 'Uang saku', 'Uang saku bulanan'),
    mk(now, cur(2), 12, 15, 'expense', 35000, 'Makanan', 'Makan siang'),
    mk(now, cur(3), 8, 10, 'expense', 25000, 'Transport', 'Ojek ke kampus'),
    mk(now, cur(4), 15, 40, 'expense', 90000, 'Belanja', 'Alat tulis'),
  ];
  const goals: Goal[] = [
    { id: `${newId()}a`, name: 'Dana darurat', target: 2000000, saved: 750000, deadline: new Date(2027, 2, 1).toISOString() },
    { id: `${newId()}b`, name: 'Liburan semester', target: 1500000, saved: 500000, deadline: new Date(2027, 5, 1).toISOString() },
  ];
  return { transactions, goals };
}

export function TransactionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  // Muat data milik user yang sedang login
  useEffect(() => {
    let cancelled = false;
    setLoadedFor(null);
    setTransactions([]);
    setGoals([]);
    if (!uid) return undefined;
    (async () => {
      try {
        const [t, g] = await Promise.all([AsyncStorage.getItem(txKey(uid)), AsyncStorage.getItem(goalKey(uid))]);
        if (cancelled) return;
        setTransactions(t ? (JSON.parse(t) as Transaction[]) : []);
        setGoals(g ? (JSON.parse(g) as Goal[]) : []);
      } catch {
        // data rusak/tidak terbaca: mulai kosong
      } finally {
        if (!cancelled) setLoadedFor(uid);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [uid]);

  // Simpan otomatis setiap ada perubahan (hanya setelah data selesai dimuat)
  useEffect(() => {
    if (uid && loadedFor === uid) AsyncStorage.setItem(txKey(uid), JSON.stringify(transactions)).catch(() => {});
  }, [transactions, loadedFor, uid]);
  useEffect(() => {
    if (uid && loadedFor === uid) AsyncStorage.setItem(goalKey(uid), JSON.stringify(goals)).catch(() => {});
  }, [goals, loadedFor, uid]);

  const addTransaction = useCallback((tx: NewTransaction) => {
    setTransactions((prev) => [{ id: newId(), ...tx }, ...prev]);
  }, []);
  const deleteTransaction = useCallback((id: string) => setTransactions((prev) => prev.filter((t) => t.id !== id)), []);

  const addGoal = useCallback((g: NewGoal) => setGoals((prev) => [...prev, { id: newId(), saved: 0, ...g }]), []);
  const addFunds = useCallback(
    (id: string, amount: number) => setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, saved: g.saved + amount } : g))),
    []
  );
  const deleteGoal = useCallback((id: string) => setGoals((prev) => prev.filter((g) => g.id !== id)), []);

  const loadDemoData = useCallback(() => {
    const demo = buildDemoData();
    setTransactions(demo.transactions);
    setGoals(demo.goals);
  }, []);
  const clearAll = useCallback(() => {
    setTransactions([]);
    setGoals([]);
  }, []);

  const value = useMemo<TransactionContextValue>(
    () => ({
      transactions, goals, loading: !!uid && loadedFor !== uid,
      addTransaction, deleteTransaction, addGoal, addFunds, deleteGoal, loadDemoData, clearAll,
    }),
    [transactions, goals, uid, loadedFor, addTransaction, deleteTransaction, addGoal, addFunds, deleteGoal, loadDemoData, clearAll]
  );
  return <TxContext.Provider value={value}>{children}</TxContext.Provider>;
}
