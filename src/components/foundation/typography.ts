// Typography System
// iOS: SF Pro, Android: Roboto
// Unified scale with platform-specific fallbacks

import { Platform } from 'react-native';

export const FontFamily = {
  ios: {
    regular: 'System',
    medium: 'System',
    semibold: 'System',
    bold: 'System',
  },
  android: {
    regular: 'Roboto',
    medium: 'Roboto',
    semibold: 'Roboto',
    bold: 'Roboto',
  },
};

export const getFontFamily = (weight: 'regular' | 'medium' | 'semibold' | 'bold' = 'regular') => {
  return Platform.select({
    ios: FontFamily.ios[weight],
    android: FontFamily.android[weight],
  });
};

// Type Scale (inspired by iOS 26 Dynamic Type + Material You)
export const Typography = {
  // Display styles (large hero text)
  display: {
    large: {
      fontSize: 57,
      lineHeight: 64,
      letterSpacing: -0.25,
      fontWeight: '400' as const,
    },
    medium: {
      fontSize: 45,
      lineHeight: 52,
      letterSpacing: 0,
      fontWeight: '400' as const,
    },
    small: {
      fontSize: 36,
      lineHeight: 44,
      letterSpacing: 0,
      fontWeight: '400' as const,
    },
  },

  // Headlines
  headline: {
    large: {
      fontSize: 32,
      lineHeight: 40,
      letterSpacing: 0,
      fontWeight: '400' as const,
    },
    medium: {
      fontSize: 28,
      lineHeight: 36,
      letterSpacing: 0,
      fontWeight: '400' as const,
    },
    small: {
      fontSize: 24,
      lineHeight: 32,
      letterSpacing: 0,
      fontWeight: '400' as const,
    },
  },

  // Titles (section headers)
  title: {
    large: {
      fontSize: 22,
      lineHeight: 28,
      letterSpacing: 0,
      fontWeight: '500' as const,
    },
    medium: {
      fontSize: 18,
      lineHeight: 24,
      letterSpacing: 0.15,
      fontWeight: '500' as const,
    },
    small: {
      fontSize: 16,
      lineHeight: 20,
      letterSpacing: 0.1,
      fontWeight: '500' as const,
    },
  },

  // Body text
  body: {
    large: {
      fontSize: 16,
      lineHeight: 24,
      letterSpacing: 0.5,
      fontWeight: '400' as const,
    },
    medium: {
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: 0.25,
      fontWeight: '400' as const,
    },
    small: {
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.4,
      fontWeight: '400' as const,
    },
  },

  // Labels (buttons, tags, captions)
  label: {
    large: {
      fontSize: 14,
      lineHeight: 20,
      letterSpacing: 0.1,
      fontWeight: '500' as const,
    },
    medium: {
      fontSize: 12,
      lineHeight: 16,
      letterSpacing: 0.5,
      fontWeight: '500' as const,
    },
    small: {
      fontSize: 11,
      lineHeight: 16,
      letterSpacing: 0.5,
      fontWeight: '500' as const,
    },
  },

  // Special styles
  hero: {
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -0.5,
    fontWeight: '700' as const,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.4,
    fontWeight: '400' as const,
  },
  overline: {
    fontSize: 11,
    lineHeight: 16,
    letterSpacing: 0.5,
    fontWeight: '500' as const,
    textTransform: 'uppercase' as const,
  },
};

// Fluid type scale that responds to screen size
export const getFluidType = (baseSize: number, scale: number = 1) => {
  // In a real implementation, this would use Dimensions to scale based on screen width
  // For now, return the base size
  return baseSize * scale;
};

// Text style helper
export const createTextStyle = (
  variant: keyof typeof Typography | 'display' | 'headline' | 'title' | 'body' | 'label',
  size: 'large' | 'medium' | 'small' = 'medium',
  weight?: 'regular' | 'medium' | 'semibold' | 'bold'
) => {
  const style = Typography[variant as keyof typeof Typography][size];
  return {
    ...style,
    fontFamily: getFontFamily(weight || 'regular'),
  };
};

export default Typography;
