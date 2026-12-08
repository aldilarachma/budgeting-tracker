import React, { type ComponentProps } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import type { Href } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../../constants/appTheme';
import { Txt } from '../../components/ui';
import type { IconName } from '../../types';

// Tab bar kustom memakai API resmi `expo-router/ui` (headless tabs), sesuai dokumentasi Expo SDK 58.
// Setiap TabTrigger = satu tab; `name` harus sama dengan nama file di folder (tabs).
// Memberi tahu TypeScript bahwa string ini adalah rute, tanpa bergantung pada tipe rute otomatis
const route = (path: string): Href => path as Href;

const TABS: { name: string; href: Href; label: string; icon: IconName }[] = [
  { name: 'beranda', href: route('/beranda'), label: 'Beranda', icon: 'home-outline' },
  { name: 'riwayat', href: route('/riwayat'), label: 'Riwayat', icon: 'receipt-text-outline' },
  { name: 'analisis', href: route('/analisis'), label: 'Analisis', icon: 'chart-bar' },
  { name: 'target', href: route('/target'), label: 'Target', icon: 'bullseye-arrow' },
  { name: 'profil', href: route('/profil'), label: 'Profil', icon: 'account-outline' },
];

type PressableRef = ComponentProps<typeof Pressable>['ref'];

type TabButtonProps = TabTriggerSlotProps & { icon: IconName; label: string };

function TabButton({ icon, label, isFocused, ref, ...rest }: TabButtonProps) {
  return (
    <Pressable {...(rest as PressableProps)} ref={ref as unknown as PressableRef} style={styles.item}>
      <View style={[styles.pill, isFocused ? { backgroundColor: colors.yellow } : null]}>
        <Icon name={icon} size={24} color={colors.ink} />
      </View>
      <Txt size={12} weight={isFocused ? 'bold' : 'regular'} color={isFocused ? colors.ink : colors.muted} style={{ marginTop: 4 }}>
        {label}
      </Txt>
    </Pressable>
  );
}

function TabBarContainer(props: TabListProps) {
  const insets = useSafeAreaInsets();
  return <View {...props} style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]} />;
}

export default function TabsLayout() {
  return (
    <Tabs style={{ flex: 1, backgroundColor: colors.bg }}>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <TabBarContainer>
          {TABS.map((t) => (
            <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
              <TabButton icon={t.icon} label={t.label} />
            </TabTrigger>
          ))}
        </TabBarContainer>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 },
  item: { flex: 1, alignItems: 'center' },
  pill: { width: 62, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
