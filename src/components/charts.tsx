import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors, radius } from '../constants/appTheme';
import { formatShort, type WeekBucket } from '../utils/format';
import { Txt } from './ui';

// Bar chart mingguan (Beranda)
export function WeeklyBars({ data }: { data: WeekBucket[] }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  const maxHeight = 120;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 18 }}>
      {data.map((d) => {
        const height = d.value > 0 ? Math.max(20, (d.value / max) * maxHeight) : 3;
        const top = d.value > 0 && d.value === max;
        return (
          <View key={d.label} style={{ flex: 1, alignItems: 'center' }}>
            <Txt size={12} color={colors.muted} style={{ marginBottom: 6 }}>{formatShort(d.value)}</Txt>
            <View style={{ width: 54, height, borderRadius: 14, backgroundColor: top ? colors.yellow : colors.yellowSoft }} />
            <Txt size={12} color={colors.muted} style={{ marginTop: 8 }}>{d.label}</Txt>
          </View>
        );
      })}
    </View>
  );
}

export type DonutSegment = { key: string; value: number; color: string };
type Arc = { seg: DonutSegment; len: number; offset: number };

// Donut chart (Analisis)
export function DonutChart({
  segments, size = 210, stroke = 26, children,
}: { segments: DonutSegment[]; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((s, x) => s + x.value, 0);

  // Hitung posisi tiap busur tanpa mengubah variabel di luar (aman untuk React Compiler)
  const arcs = segments.reduce<Arc[]>((acc, seg) => {
    const len = total > 0 ? (seg.value / total) * c : 0;
    const last = acc[acc.length - 1];
    const offset = last ? last.offset + last.len : 0;
    return [...acc, { seg, len, offset }];
  }, []);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <G rotation="-90" origin={`${size / 2}, ${size / 2}`}>
          <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.beige} strokeWidth={stroke} fill="none" />
          {total > 0 &&
            arcs.map(({ seg, len, offset }) => (
              <Circle
                key={seg.key}
                cx={size / 2}
                cy={size / 2}
                r={r}
                stroke={seg.color}
                strokeWidth={stroke}
                fill="none"
                strokeDasharray={`${len} ${c - len}`}
                strokeDashoffset={-offset}
              />
            ))}
        </G>
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>{children}</View>
    </View>
  );
}

export function ProgressBar({ percent, color, height = 8 }: { percent: number; color: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: radius.pill, backgroundColor: colors.beige, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(100, percent))}%`, height, borderRadius: radius.pill, backgroundColor: color }} />
    </View>
  );
}
