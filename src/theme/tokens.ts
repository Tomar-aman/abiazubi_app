import { Platform, ViewStyle } from 'react-native';

export const colors = {
  orange: '#F1841D',
  orangeDark: '#E46F05',
  orangeHover: '#D9720F',
  orangeTint: '#FFF4EA',

  teal: '#0096A4',
  tealDark: '#005C66',
  tealHover: '#007A86',
  tealTint: '#E6FFFA',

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

  fieldLabel: '#834331',
  danger: '#E53E3E',
  dangerTint: '#FFF5F5',
  success: '#2F855A',
  checkGreen: '#43A047',
  checkGreenDark: '#2E7D32',
  successTrack: '#38A169',
  successTint: '#F0FFF4',
  wordBlue: '#2B6CB0',
  wordTint: '#EBF8FF',
  youtubeRed: '#FF0000',

  overlay: 'rgba(26, 32, 44, 0.55)',
  overlayDark: 'rgba(26, 32, 44, 0.65)',
  focusRing: 'rgba(0, 150, 164, 0.12)',
  activeTabPill: 'rgba(0, 150, 164, 0.12)',
  tealUploadBg: 'rgba(0, 150, 164, 0.04)',
  tealBorderSubtle: 'rgba(0, 150, 164, 0.18)',
  tealBorderLight: 'rgba(0, 150, 164, 0.12)',
  tealBadgeBg: 'rgba(0, 150, 164, 0.08)',
  glass: 'rgba(255, 255, 255, 0.16)',
  glassSubtle: 'rgba(255, 255, 255, 0.14)',
  glassChip: 'rgba(255, 255, 255, 0.18)',
  whiteSoft: 'rgba(255, 255, 255, 0.88)',
  whiteMuted: 'rgba(255, 255, 255, 0.8)',
  whiteFaint: 'rgba(255, 255, 255, 0.5)',
  whiteSubtle: 'rgba(255, 255, 255, 0.3)',
  whiteCardGlass: 'rgba(255, 255, 255, 0.95)',
  orangeBlob: 'rgba(241, 132, 29, 0.28)',
  orangeBlobStrong: 'rgba(241, 132, 29, 0.35)',
  orangeBlobHero: 'rgba(241, 132, 29, 0.45)',
  orangeBlobSoft: 'rgba(241, 132, 29, 0.18)',
  tealBlobSoft: 'rgba(0, 150, 164, 0.22)',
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
  glowGreen: Platform.select({
    ios: {
      shadowColor: '#2E7D32',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.35,
      shadowRadius: 3,
    },
    default: {
      elevation: 3,
      shadowColor: '#2E7D32',
    },
  }),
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
      shadowColor: '#00505A',
      shadowOffset: { width: 0, height: 20 },
      shadowOpacity: 0.22,
      shadowRadius: 24,
    },
    default: {
      elevation: 10,
      shadowColor: '#00505A',
    },
  }),
  glowOrange: Platform.select({
    ios: {
      shadowColor: '#F1841D',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.55,
      shadowRadius: 16,
    },
    default: {
      elevation: 8,
      shadowColor: '#F1841D',
    },
  }),
  glowTeal: Platform.select({
    ios: {
      shadowColor: '#0096A4',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 14,
    },
    default: {
      elevation: 6,
      shadowColor: '#0096A4',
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
  '#0096A4',
  '#F1841D',
  '#2D3748',
  '#A87B6F',
  '#2B6CB0',
  '#2F855A',
] as const;
