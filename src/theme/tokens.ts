import { Platform, ViewStyle } from 'react-native';

export const colors = {
  violet: '#AE599E',
  violetDark: '#8E3F8C',
  violetHover: '#9A4C8B',
  violetTint: '#F8EEF6',

  teal: '#00ABC7',
  tealDark: '#00788C',
  tealHover: '#0094AD',
  tealTint: '#E5F8FB',

  n900: '#1A202C',
  n800: '#2D3748',
  n700: '#4A5568',
  n600: '#5A6475',
  n500: '#718096',
  n400: '#A0AEC0',
  n300: '#CBD5E0',
  n200: '#E2E8F0',
  n100: '#EDF2F7',
  n50: '#F7FAFC',

  bg: '#F5F7FA',
  white: '#FFFFFF',

  fieldLabel: '#7D3B70',
  danger: '#E53E3E',
  dangerTint: '#FFF5F5',
  success: '#2F855A',
  successTrack: '#38A169',
  successTint: '#F0FFF4',
  wordBlue: '#2B6CB0',
  wordTint: '#EBF8FF',
  youtubeRed: '#FF0000',

  overlay: 'rgba(26, 32, 44, 0.55)',
  overlayDark: 'rgba(26, 32, 44, 0.65)',
  focusRing: 'rgba(0, 171, 199, 0.12)',
  activeTabPill: 'rgba(0, 171, 199, 0.12)',
  tealUploadBg: 'rgba(0, 171, 199, 0.04)',
  tealBorderSubtle: 'rgba(0, 171, 199, 0.18)',
  tealBorderLight: 'rgba(0, 171, 199, 0.12)',
  tealBadgeBg: 'rgba(0, 171, 199, 0.08)',
  glass: 'rgba(255, 255, 255, 0.16)',
  glassSubtle: 'rgba(255, 255, 255, 0.14)',
  glassChip: 'rgba(255, 255, 255, 0.18)',
  whiteSoft: 'rgba(255, 255, 255, 0.88)',
  whiteMuted: 'rgba(255, 255, 255, 0.8)',
  whiteFaint: 'rgba(255, 255, 255, 0.5)',
  whiteSubtle: 'rgba(255, 255, 255, 0.3)',
  whiteCardGlass: 'rgba(255, 255, 255, 0.95)',
  violetBlob: 'rgba(174, 89, 158, 0.28)',
  violetBlobStrong: 'rgba(174, 89, 158, 0.35)',
  violetBlobHero: 'rgba(174, 89, 158, 0.45)',
  violetBlobSoft: 'rgba(174, 89, 158, 0.18)',
  tealBlobSoft: 'rgba(0, 171, 199, 0.22)',
  whiteBlobSoft: 'rgba(255, 255, 255, 0.18)',
} as const;

export const fonts = {
  regular: 'Poppins-Regular',
  medium: 'Poppins-Medium',
  semiBold: 'Poppins-SemiBold',
  bold: 'Poppins-Bold',
  extraBold: 'Poppins-ExtraBold',
} as const;

export const radii = {
  xs: 4,
  sm: 6,
  md: 8,
  lg: 10,
  xl: 12,
  xxl: 14,
  card: 16,
  tileLg: 18,
  role: 20,
  sheet: 24,
  splashCard: 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const shadows: Record<string, ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 16,
    },
    default: {
      elevation: 3,
      shadowColor: '#000000',
    },
  }),
  float: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.1,
      shadowRadius: 25,
    },
    default: {
      elevation: 6,
      shadowColor: '#000000',
    },
  }),
  elev: Platform.select({
    ios: {
      shadowColor: '#005866',
      shadowOffset: { width: 0, height: 20 },
      shadowOpacity: 0.22,
      shadowRadius: 24,
    },
    default: {
      elevation: 10,
      shadowColor: '#005866',
    },
  }),
  glowViolet: Platform.select({
    ios: {
      shadowColor: '#AE599E',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.55,
      shadowRadius: 16,
    },
    default: {
      elevation: 8,
      shadowColor: '#AE599E',
    },
  }),
  glowTeal: Platform.select({
    ios: {
      shadowColor: '#00ABC7',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 14,
    },
    default: {
      elevation: 6,
      shadowColor: '#00ABC7',
    },
  }),
  tabBar: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -2 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
    },
    default: {
      elevation: 10,
      shadowColor: '#000000',
    },
  }),
  actionBar: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: 0.08,
      shadowRadius: 20,
    },
    default: {
      elevation: 12,
      shadowColor: '#000000',
    },
  }),
  dialog: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 30 },
      shadowOpacity: 0.4,
      shadowRadius: 30,
    },
    default: {
      elevation: 18,
      shadowColor: '#000000',
    },
  }),
  heart: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
    },
    default: {
      elevation: 3,
      shadowColor: '#000000',
    },
  }),
  logoDetail: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 15,
    },
    default: {
      elevation: 4,
      shadowColor: '#000000',
    },
  }),
};

export const MARK_PALETTE = [
  '#00ABC7',
  '#AE599E',
  '#2D3748',
  '#A87B6F',
  '#2B6CB0',
  '#2F855A',
] as const;
