import React, { createContext, useContext, useState, useEffect } from 'react';
import { Appearance, ColorSchemeName, Platform, useColorScheme as useDeviceColorScheme } from 'react-native';
import { PaperProvider, MD3LightTheme, MD3DarkTheme, MD3Theme } from 'react-native-paper';
import { Colors } from './colors';
import { Typography, getFontFamily } from './typography';
import { Spacing, BorderRadius } from './spacing';

// Extended theme type with our custom design tokens
type AppTheme = MD3Theme & {
  colors: MD3Theme['colors'] & {
    // Glassmorphism colors
    glass: {
      light: string;
      medium: string;
      dark: string;
      ultra: string;
      border: string;
      shadow: string;
      shadowElevated: string;
    };
    glassDark: {
      light: string;
      medium: string;
      dark: string;
      ultra: string;
      border: string;
      shadow: string;
    };
    // Semantic colors
    success: { light: string; main: string; dark: string };
    warning: { light: string; main: string; dark: string };
    error: { light: string; main: string; dark: string };
    info: { light: string; main: string; dark: string };
    // Category colors
    categories: Record<string, string>;
  };
  typography: typeof Typography;
  spacing: typeof Spacing;
  borderRadius: typeof BorderRadius;
  isDark: boolean;
  isIOS: boolean;
  isAndroid: boolean;
};

// Create themes
const createAppTheme = (colorScheme: ColorSchemeName): AppTheme => {
  const isDark = colorScheme === 'dark';
  const isIOS = Platform.OS === 'ios';
  const isAndroid = Platform.OS === 'android';

  const baseTheme = isDark ? MD3DarkTheme : MD3LightTheme;

  return {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      // Override with our brand colors
      primary: Colors.primary[500],
      onPrimary: '#FFFFFF',
      primaryContainer: Colors.primary[100],
      onPrimaryContainer: Colors.primary[900],
      secondary: Colors.primary[300],
      onSecondary: '#FFFFFF',
      secondaryContainer: Colors.primary[50],
      onSecondaryContainer: Colors.primary[800],
      background: isDark ? Colors.background.dark : Colors.background.light,
      onBackground: isDark ? '#FFFFFF' : '#000000',
      surface: isDark ? Colors.glassDark.light : Colors.glass.light,
      onSurface: isDark ? '#FFFFFF' : '#000000',
      surfaceVariant: isDark ? Colors.glassDark.medium : Colors.glass.medium,
      onSurfaceVariant: isDark ? '#CCCCCC' : '#666666',
      outline: isDark ? Colors.glassDark.border : Colors.glass.border,
      error: Colors.error.main,
      onError: '#FFFFFF',
      // Glassmorphism colors
      glass: isDark ? Colors.glassDark : Colors.glass,
      glassDark: Colors.glassDark,
      // Semantic colors
      success: Colors.success,
      warning: Colors.warning,
      error: Colors.error,
      info: Colors.info,
      // Category colors
      categories: Colors.categories,
    },
    typography: Typography,
    spacing: Spacing,
    borderRadius: BorderRadius,
    isDark,
    isIOS,
    isAndroid,
    fonts: {
      ...baseTheme.fonts,
      displayLarge: { ...Typography.display.large, fontFamily: getFontFamily('regular') },
      displayMedium: { ...Typography.display.medium, fontFamily: getFontFamily('regular') },
      displaySmall: { ...Typography.display.small, fontFamily: getFontFamily('regular') },
      headlineLarge: { ...Typography.headline.large, fontFamily: getFontFamily('regular') },
      headlineMedium: { ...Typography.headline.medium, fontFamily: getFontFamily('regular') },
      headlineSmall: { ...Typography.headline.small, fontFamily: getFontFamily('regular') },
      titleLarge: { ...Typography.title.large, fontFamily: getFontFamily('medium') },
      titleMedium: { ...Typography.title.medium, fontFamily: getFontFamily('medium') },
      titleSmall: { ...Typography.title.small, fontFamily: getFontFamily('medium') },
      bodyLarge: { ...Typography.body.large, fontFamily: getFontFamily('regular') },
      bodyMedium: { ...Typography.body.medium, fontFamily: getFontFamily('regular') },
      bodySmall: { ...Typography.body.small, fontFamily: getFontFamily('regular') },
      labelLarge: { ...Typography.label.large, fontFamily: getFontFamily('medium') },
      labelMedium: { ...Typography.label.medium, fontFamily: getFontFamily('medium') },
      labelSmall: { ...Typography.label.small, fontFamily: getFontFamily('medium') },
    },
  };
};

// Theme Context
interface ThemeContextType {
  theme: AppTheme;
  colorScheme: ColorSchemeName;
  toggleColorScheme: () => void;
  setColorScheme: (scheme: ColorSchemeName) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useAppTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultColorScheme?: ColorSchemeName;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  defaultColorScheme,
}) => {
  const deviceColorScheme = useDeviceColorScheme();
  const [colorScheme, setColorSchemeState] = useState<ColorSchemeName>(
    defaultColorScheme || deviceColorScheme || 'light'
  );

  // Update theme when device appearance changes
  useEffect(() => {
    if (!defaultColorScheme) {
      const subscription = Appearance.addChangeListener(({ colorScheme: newScheme }) => {
        setColorSchemeState(newScheme);
      });
      return () => subscription.remove();
    }
  }, [defaultColorScheme]);

  const theme = createAppTheme(colorScheme);

  const toggleColorScheme = () => {
    setColorSchemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const setColorScheme = (scheme: ColorSchemeName) => {
    setColorSchemeState(scheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, colorScheme, toggleColorScheme, setColorScheme }}>
      <PaperProvider theme={theme}>{children}</PaperProvider>
    </ThemeContext.Provider>
  );
};

// Hook for use with react-native-paper
export const useTheme = useAppTheme;

export type { AppTheme };
export default ThemeProvider;
