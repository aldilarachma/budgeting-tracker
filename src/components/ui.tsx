import React, { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, type FontWeight } from '../constants/appTheme';
import { getCategory } from '../constants/categories';
import type { IconName, Month, Transaction } from '../types';
import {
  formatDayShort, formatTime, formatTxAmount, monthLabel, recentMonths, sameMonth, shiftMonth,
} from '../utils/format';

type TxtProps = TextProps & { weight?: FontWeight; size?: number; color?: string };

export function Txt({ weight = 'regular', size = 14, color = colors.ink, style, ...rest }: TxtProps) {
  return <Text {...rest} style={[{ fontFamily: fonts[weight], fontSize: size, color }, style]} />;
}

export function Screen({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <SafeAreaView edges={['top']} style={[{ flex: 1, backgroundColor: colors.bg }, style]}>
      {children}
    </SafeAreaView>
  );
}

export function BrandMark({ size = 44 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.3, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="wallet-outline" size={size * 0.5} color={colors.ink} />
    </View>
  );
}

type PrimaryButtonProps = {
  label: string;
  icon?: IconName;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrimaryButton({ label, icon = 'arrow-right', onPress, disabled, style }: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.primary, { opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}
    >
      <Txt weight="medium" size={16}>{label}</Txt>
      <Icon name={icon} size={20} color={colors.ink} style={{ marginLeft: 10 }} />
    </Pressable>
  );
}

export function IconButton({ icon, onPress, size = 48 }: { icon: IconName; onPress?: () => void; size?: number }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.iconBtn, { width: size, height: size, opacity: pressed ? 0.7 : 1 }]}
    >
      <Icon name={icon} size={22} color={colors.ink} />
    </Pressable>
  );
}

type TextFieldProps = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label?: string;
  icon?: IconName;
  secure?: boolean;
  error?: string;
  style?: StyleProp<ViewStyle>;
};

export function TextField({ label, icon, secure, error, style, ...props }: TextFieldProps) {
  const [hidden, setHidden] = useState(!!secure);
  return (
    <View style={[{ marginBottom: 16 }, style]}>
      {label ? <Txt weight="semibold" style={{ marginBottom: 8 }}>{label}</Txt> : null}
      <View style={[styles.field, error ? { borderColor: colors.red } : null]}>
        <TextInput
          {...props}
          secureTextEntry={hidden}
          placeholderTextColor="#B5B1A8"
          style={styles.fieldInput}
        />
        {secure ? (
          <Pressable hitSlop={10} onPress={() => setHidden((h) => !h)}>
            <Icon name={hidden ? 'eye-off-outline' : 'eye-outline'} size={22} color={colors.muted} />
          </Pressable>
        ) : icon ? (
          <Icon name={icon} size={22} color={colors.muted} />
        ) : null}
      </View>
      {error ? <Txt size={12} color={colors.red} style={{ marginTop: 6 }}>{error}</Txt> : null}
    </View>
  );
}

export function MonthSwitcher({ value, onChange }: { value: Month; onChange: (m: Month) => void }) {
  return (
    <View style={styles.switcher}>
      <Pressable hitSlop={14} onPress={() => onChange(shiftMonth(value, -1))}>
        <Icon name="chevron-left" size={26} color={colors.muted} />
      </Pressable>
      <Txt weight="semibold" size={15}>{monthLabel(value)}</Txt>
      <Pressable hitSlop={14} onPress={() => onChange(shiftMonth(value, 1))}>
        <Icon name="chevron-right" size={26} color={colors.muted} />
      </Pressable>
    </View>
  );
}

type BottomSheetProps = { visible: boolean; onClose: () => void; title?: string; children: ReactNode };

export function BottomSheet({ visible, onClose, title, children }: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(43,45,66,0.35)' }]} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 20 }]}>
          <View style={styles.sheetHandle} />
          {title ? <Txt weight="semibold" size={20} style={{ marginBottom: 16 }}>{title}</Txt> : null}
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

type MonthPickerModalProps = { visible: boolean; value: Month; onSelect: (m: Month) => void; onClose: () => void };

export function MonthPickerModal({ visible, value, onSelect, onClose }: MonthPickerModalProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Pilih bulan">
      {recentMonths(12).map((m) => {
        const active = sameMonth(m, value);
        return (
          <Pressable
            key={`${m.year}-${m.month}`}
            onPress={() => { onSelect(m); onClose(); }}
            style={[styles.monthRow, active && { backgroundColor: colors.yellowSoft }]}
          >
            <Txt weight={active ? 'semibold' : 'regular'} size={15}>{monthLabel(m)}</Txt>
            {active ? <Icon name="check" size={20} color={colors.ink} /> : null}
          </Pressable>
        );
      })}
    </BottomSheet>
  );
}

type TransactionRowProps = { tx: Transaction; meta?: 'time' | 'date'; onLongPress?: () => void };

export function TransactionRow({ tx, meta = 'time', onLongPress }: TransactionRowProps) {
  const cat = getCategory(tx.type, tx.category);
  const income = tx.type === 'income';
  return (
    <Pressable onLongPress={onLongPress} delayLongPress={350} style={styles.txRow}>
      <View style={[styles.catBox, { backgroundColor: income ? colors.greenSoft : colors.beige }]}>
        <Icon name={cat.icon} size={22} color={income ? colors.green : colors.ink} />
      </View>
      <View style={{ flex: 1, paddingHorizontal: 14 }}>
        <Txt weight="semibold" size={15} numberOfLines={1}>{tx.note || tx.category}</Txt>
        <Txt size={13} color={colors.muted} style={{ marginTop: 2 }}>
          {income ? 'Pemasukan' : tx.category} · {meta === 'date' ? formatDayShort(tx.date) : formatTime(tx.date)}
        </Txt>
      </View>
      <Txt weight="medium" size={15} color={income ? colors.green : colors.red}>{formatTxAmount(tx)}</Txt>
    </Pressable>
  );
}

type EmptyStateProps = { icon?: IconName; title: string; subtitle?: string };

export function EmptyState({ icon = 'inbox-outline', title, subtitle }: EmptyStateProps) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, paddingHorizontal: 24 }}>
      <View style={[styles.catBox, { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.yellowSoft }]}>
        <Icon name={icon} size={30} color={colors.ink} />
      </View>
      <Txt weight="semibold" size={16} style={{ marginTop: 14 }}>{title}</Txt>
      {subtitle ? <Txt size={13} color={colors.muted} style={{ marginTop: 4, textAlign: 'center' }}>{subtitle}</Txt> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  primary: {
    height: 58, borderRadius: radius.lg, backgroundColor: colors.yellow,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
  },
  iconBtn: {
    borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  field: {
    height: 56, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20,
  },
  fieldInput: { flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, paddingVertical: 0 },
  switcher: {
    height: 52, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16,
  },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, maxHeight: '85%' },
  sheetHandle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.border, marginBottom: 16 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingVertical: 13, borderRadius: 14 },
  txRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  catBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
