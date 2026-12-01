export const colors = {
  bg: '#FBF8F4',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EEE7',
  text: '#2B2620',
  textSoft: '#4A433B',
  textMuted: '#6F665C',
  border: '#E7DFD4',
  primary: '#2F6F5E',
  primaryDark: '#24574A',
  primaryText: '#FFFFFF',
  primarySoft: '#E3F0EB',
  primarySoftBorder: '#C9E0D6',
  accent: '#E08A3C',
  accentSoft: '#FCEBDA',
  warnText: '#8A3A12',
  okText: '#8A5A12',
  good: '#23683F',
  goodSoft: '#E6F4EC',
  bad: '#A3301F',
  badSoft: '#FBE5E2',
  neutralDay: '#D9CFC2',
  partly: '#E9C46A',
  notHelped: '#C2410C',
  overlay: 'rgba(43,38,32,0.45)',
};

/** Manrope families, one per weight (custom fonts ignore fontWeight on Android). */
export const ff = {
  regular: 'Manrope_400Regular',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };

export const radius = { sm: 8, md: 12, lg: 14, xl: 16, xxl: 20, pill: 999 };

export const font = {
  h1: { fontSize: 26, lineHeight: 32, fontFamily: ff.extrabold, color: colors.text },
  h2: { fontSize: 20, lineHeight: 26, fontFamily: ff.extrabold, color: colors.text },
  h3: { fontSize: 17, lineHeight: 22, fontFamily: ff.extrabold, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, fontFamily: ff.regular, color: colors.text },
  bodyBold: { fontSize: 15, lineHeight: 22, fontFamily: ff.bold, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, fontFamily: ff.regular, color: colors.textMuted },
  smallBold: { fontSize: 13, lineHeight: 18, fontFamily: ff.bold, color: colors.textMuted },
  label: { fontSize: 13, lineHeight: 18, fontFamily: ff.extrabold, color: colors.textMuted, letterSpacing: 0.3 },
};
