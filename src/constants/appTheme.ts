// Design tokens (diambil dari desain Figma). Sesuaikan hex-nya dengan Inspect di Figma bila perlu.
// Nama file sengaja "appTheme" agar tidak bentrok dengan constants/theme.ts bawaan template.
export type FontWeight = 'regular' | 'medium' | 'semibold' | 'bold';

export const colors = {
  bg: '#FCFAF6',
  surface: '#FFFFFF',
  yellow: '#FFD166',
  yellowSoft: '#FFEFC8',
  ink: '#2B2D42',
  muted: '#8A8A8F',
  border: '#EDE6DA',
  beige: '#F5EFE8',
  green: '#4F8A6B',
  greenSoft: '#E6F1EA',
  red: '#C0705A',
  redSoft: '#F8EBE5',
} as const;

export const fonts: Record<FontWeight, string> = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const radius = { md: 16, lg: 22, xl: 28, pill: 999 } as const;
