export const colors = {
  bg: '#FBF8F4',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EEE7',
  text: '#2B2620',
  textMuted: '#6F665C',
  border: '#E7DFD4',
  primary: '#2F6F5E',
  primaryText: '#FFFFFF',
  primarySoft: '#E3F0EB',
  accent: '#E08A3C',
  accentSoft: '#FCEBDA',
  good: '#2F855A',
  ok: '#B7791F',
  bad: '#C0392B',
  goodSoft: '#E6F4EC',
  okSoft: '#FBF1DD',
  badSoft: '#FBE5E2',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };

export const font = {
  h1: { fontSize: 26, fontWeight: '700' as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: '700' as const, color: colors.text },
  h3: { fontSize: 16, fontWeight: '700' as const, color: colors.text },
  body: { fontSize: 15, lineHeight: 22, color: colors.text },
  small: { fontSize: 13, lineHeight: 18, color: colors.textMuted },
};
