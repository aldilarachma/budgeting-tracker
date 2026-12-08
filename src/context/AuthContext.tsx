import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import type { User } from '../types';

// Autentikasi LOKAL: akun disimpan di AsyncStorage perangkat (tanpa backend).
// Password di-hash SHA-256 + salt. Ini hanya "gerbang" lokal, bukan keamanan tingkat produksi.
const USERS_KEY = '@bt/users';
const SESSION_KEY = '@bt/session';
const ONBOARD_KEY = '@bt/onboarded';

type StoredUser = User & { salt: string; passwordHash: string };
export type AuthResult = { ok: true } | { ok: false; error: string };

type AuthContextValue = {
  ready: boolean;
  user: User | null;
  onboarded: boolean;
  markOnboarded: () => Promise<void>;
  register: (input: { name: string; email: string; password: string }) => Promise<AuthResult>;
  login: (input: { email: string; password: string }) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<Pick<User, 'name' | 'notifications'>>) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam <AuthProvider>');
  return ctx;
}

export const isValidEmail = (e: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e).trim());
export const isValidPassword = (p: string): boolean => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);

const newId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const hashPassword = (password: string, salt: string): Promise<string> =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

const readUsers = async (): Promise<StoredUser[]> => {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as StoredUser[]) : [];
  } catch {
    return [];
  }
};
const publicUser = (u: StoredUser): User => ({
  id: u.id,
  name: u.name,
  email: u.email,
  notifications: u.notifications !== false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [onboarded, setOnboarded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [sessionId, ob, users] = await Promise.all([
          AsyncStorage.getItem(SESSION_KEY),
          AsyncStorage.getItem(ONBOARD_KEY),
          readUsers(),
        ]);
        setOnboarded(ob === '1');
        const found = users.find((u) => u.id === sessionId);
        if (found) setUser(publicUser(found));
      } catch {
        // abaikan, anggap belum login
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const markOnboarded = useCallback(async () => {
    setOnboarded(true);
    try {
      await AsyncStorage.setItem(ONBOARD_KEY, '1');
    } catch {}
  }, []);

  const register = useCallback<AuthContextValue['register']>(async ({ name, email, password }) => {
    const users = await readUsers();
    const mail = email.trim().toLowerCase();
    if (users.some((u) => u.email === mail)) return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
    const salt = Crypto.randomUUID();
    const passwordHash = await hashPassword(password, salt);
    const u: StoredUser = { id: newId(), name: name.trim(), email: mail, salt, passwordHash, notifications: true };
    await AsyncStorage.setItem(USERS_KEY, JSON.stringify([...users, u]));
    await AsyncStorage.setItem(SESSION_KEY, u.id);
    setUser(publicUser(u));
    return { ok: true };
  }, []);

  const login = useCallback<AuthContextValue['login']>(async ({ email, password }) => {
    const users = await readUsers();
    const mail = email.trim().toLowerCase();
    const found = users.find((u) => u.email === mail);
    if (!found) return { ok: false, error: 'Email belum terdaftar.' };
    const hash = await hashPassword(password, found.salt);
    if (hash !== found.passwordHash) return { ok: false, error: 'Password salah.' };
    await AsyncStorage.setItem(SESSION_KEY, found.id);
    setUser(publicUser(found));
    return { ok: true };
  }, []);

  const logout = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch {}
    setUser(null);
  }, []);

  const userId = user?.id;
  const updateProfile = useCallback<AuthContextValue['updateProfile']>(
    async (patch) => {
      const users = await readUsers();
      const next = users.map((u) => (u.id === userId ? { ...u, ...patch } : u));
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(next));
      setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    [userId]
  );

  const value = useMemo<AuthContextValue>(
    () => ({ ready, user, onboarded, markOnboarded, register, login, logout, updateProfile }),
    [ready, user, onboarded, markOnboarded, register, login, logout, updateProfile]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
