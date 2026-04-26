// iOS 26 Liquid Glass + Material You Inspired Color Palette
// Unified cross-platform design system

export const Colors = {
  // Primary Brand Colors
  primary: {
    50: '#FCE4EC',
    100: '#F8BBD9',
    200: '#F48FB1',
    300: '#F06292',
    400: '#EC407A',
    500: '#E91E63', // Main brand color
    600: '#D81B60',
    700: '#C2185B',
    800: '#AD1457',
    900: '#880E4F',
  },

  // iOS 26 Glassmorphism Colors
  glass: {
    light: 'rgba(255, 255, 255, 0.72)',
    medium: 'rgba(255, 255, 255, 0.52)',
    dark: 'rgba(255, 255, 255, 0.32)',
    ultra: 'rgba(255, 255, 255, 0.15)',
    border: 'rgba(255, 255, 255, 0.4)',
    shadow: 'rgba(0, 0, 0, 0.08)',
    shadowElevated: 'rgba(0, 0, 0, 0.12)',
  },

  // Dark Mode Glass
  glassDark: {
    light: 'rgba(30, 30, 30, 0.72)',
    medium: 'rgba(30, 30, 30, 0.52)',
    dark: 'rgba(30, 30, 30, 0.32)',
    ultra: 'rgba(30, 30, 30, 0.15)',
    border: 'rgba(255, 255, 255, 0.1)',
    shadow: 'rgba(0, 0, 0, 0.3)',
  },

  // Semantic Colors
  success: {
    light: '#E8F5E9',
    main: '#4CAF50',
    dark: '#2E7D32',
  },
  warning: {
    light: '#FFF3E0',
    main: '#FF9800',
    dark: '#E65100',
  },
  error: {
    light: '#FFEBEE',
    main: '#F44336',
    dark: '#C62828',
  },
  info: {
    light: '#E3F2FD',
    main: '#2196F3',
    dark: '#1565C0',
  },

  // Neutral Scale
  gray: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  // Category Colors (for charts, activities, etc.)
  categories: {
    romance: '#E91E63',
    intimacy: '#9C27B0',
    communication: '#2196F3',
    health: '#4CAF50',
    finance: '#FF9800',
    adventure: '#00BCD4',
    other: '#757575',
  },

  // Background Colors
  background: {
    light: '#F5F5F7', // iOS system gray 6
    dark: '#1C1C1E',  // iOS system gray 1
    card: '#FFFFFF',
    elevated: '#FFFFFF',
  },

  // Text Colors
  text: {
    primary: '#000000',
    secondary: '#666666',
    tertiary: '#999999',
    inverse: '#FFFFFF',
    disabled: '#C7C7CC',
  },

  // Accent Gradients
  gradients: {
    primary: ['#E91E63', '#9C27B0'],
    health: ['#4CAF50', '#8BC34A'],
    intimacy: ['#E91E63', '#F48FB1'],
    success: ['#4CAF50', '#81C784'],
    glass: ['rgba(255,255,255,0.8)', 'rgba(255,255,255,0.4)'],
  },
};

// Dynamic color function for Material You-style theming
export const getDynamicColor = (baseColor: string, opacity: number = 1): string => {
  // Convert hex to rgba
  const hex = baseColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

// Glassmorphism shadow styles
export const glassShadows = {
  small: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  medium: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
  },
  large: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  elevated: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.16,
    shadowRadius: 32,
    elevation: 12,
  },
};

export default Colors;
