// Thème de couleurs professionnel pour l'application
export const colors = {
  // Couleurs principales
  primary: '#FF385C', // Rose/Rouge principal (style Airbnb)
  primaryDark: '#E31C5F',
  primaryLight: '#FF5A7F',
  
  // Couleurs secondaires
  secondary: '#00A699', // Turquoise
  secondaryDark: '#008A80',
  
  // Couleurs neutres
  background: '#FFFFFF',
  surface: '#F7F7F7',
  card: '#FFFFFF',
  
  // Texte
  text: '#222222',
  textSecondary: '#717171',
  textLight: '#B0B0B0',
  
  // Bordures
  border: '#DDDDDD',
  borderLight: '#EBEBEB',
  
  // États
  success: '#00A699',
  error: '#C13515',
  warning: '#FFA500',
  info: '#0078D4',
  
  // Overlay
  overlay: 'rgba(0, 0, 0, 0.5)',
  overlayLight: 'rgba(0, 0, 0, 0.2)',
  
  // Badge
  badgeBackground: '#FF385C',
  badgeText: '#FFFFFF',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 999,
};

export const typography = {
  h1: {
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 40,
  },
  h2: {
    fontSize: 28,
    fontWeight: '700' as const,
    lineHeight: 36,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 32,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 28,
  },
  body: {
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 24,
  },
  bodySmall: {
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400' as const,
    lineHeight: 16,
  },
  button: {
    fontSize: 16,
    fontWeight: '600' as const,
    lineHeight: 24,
  },
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
};
