import React from 'react';
import { View, StyleSheet, ViewStyle, Platform } from 'react-native';
import { useAppTheme } from '../foundation/ThemeProvider';
import { Spacing, BorderRadius } from '../foundation/spacing';
import { glassShadows } from '../foundation/colors';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: 'light' | 'medium' | 'dark' | 'ultra';
  elevation?: 'none' | 'small' | 'medium' | 'large' | 'elevated';
  borderRadius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  bordered?: boolean;
  padded?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  intensity = 'light',
  elevation = 'medium',
  borderRadius = 'xl',
  bordered = true,
  padded = true,
}) => {
  const { theme } = useAppTheme();

  // Get glass color based on intensity
  const getGlassColor = () => {
    if (theme.isDark) {
      switch (intensity) {
        case 'light': return theme.colors.glassDark.light;
        case 'medium': return theme.colors.glassDark.medium;
        case 'dark': return theme.colors.glassDark.dark;
        case 'ultra': return theme.colors.glassDark.ultra;
      }
    }
    switch (intensity) {
      case 'light': return theme.colors.glass.light;
      case 'medium': return theme.colors.glass.medium;
      case 'dark': return theme.colors.glass.dark;
      case 'ultra': return theme.colors.glass.ultra;
    }
  };

  // Get shadow style based on elevation
  const getShadowStyle = () => {
    switch (elevation) {
      case 'none': return {};
      case 'small': return glassShadows.small;
      case 'medium': return glassShadows.medium;
      case 'large': return glassShadows.large;
      case 'elevated': return glassShadows.elevated;
    }
  };

  // Get border radius
  const getBorderRadius = () => {
    switch (borderRadius) {
      case 'none': return BorderRadius.none;
      case 'sm': return BorderRadius.sm;
      case 'md': return BorderRadius.md;
      case 'lg': return BorderRadius.lg;
      case 'xl': return BorderRadius.xl;
      case 'xxl': return BorderRadius.xxl;
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: getGlassColor(),
          borderRadius: getBorderRadius(),
          borderWidth: bordered ? 1 : 0,
          borderColor: theme.isDark ? theme.colors.glassDark.border : theme.colors.glass.border,
          padding: padded ? Spacing.card.padding : 0,
          ...getShadowStyle(),
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    // iOS 26 glass effect
    ...Platform.select({
      ios: {
        backdropFilter: 'blur(20px)',
      },
      android: {
        // Android uses elevation for depth
        elevation: 4,
      },
    }),
  },
});

export default GlassCard;
