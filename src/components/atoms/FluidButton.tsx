import React, { useState } from 'react';
import { 
  TouchableOpacity, 
  StyleSheet, 
  ViewStyle, 
  TextStyle,
  Platform,
  Pressable,
  Animated,
  View
} from 'react-native';
import { Text, useTheme as usePaperTheme } from 'react-native-paper';
import { useAppTheme } from '../foundation/ThemeProvider';
import { Spacing, BorderRadius } from '../foundation/spacing';

interface FluidButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: 'filled' | 'outlined' | 'ghost' | 'glass';
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  textStyle?: TextStyle;
  elevation?: 'none' | 'small' | 'medium' | 'large';
}

export const FluidButton: React.FC<FluidButtonProps> = ({
  children,
  onPress,
  variant = 'filled',
  size = 'medium',
  color = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon,
  style,
  textStyle,
  elevation = 'small',
}) => {
  const { theme } = useAppTheme();
  const paperTheme = usePaperTheme();
  const [scaleAnim] = useState(new Animated.Value(1));
  const [pressed, setPressed] = useState(false);

  // Get color value
  const getColor = () => {
    switch (color) {
      case 'primary': return theme.colors.primary;
      case 'secondary': return theme.colors.secondary;
      case 'success': return theme.colors.success.main;
      case 'error': return theme.colors.error.main;
      case 'warning': return theme.colors.warning.main;
      default: return theme.colors.primary;
    }
  };

  // Get size dimensions
  const getSize = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: Spacing.sm,
          paddingHorizontal: Spacing.md,
          fontSize: theme.typography.label.small.fontSize,
          borderRadius: BorderRadius.md,
        };
      case 'medium':
        return {
          paddingVertical: Spacing.button.paddingVertical,
          paddingHorizontal: Spacing.button.paddingHorizontal,
          fontSize: theme.typography.label.medium.fontSize,
          borderRadius: BorderRadius.lg,
        };
      case 'large':
        return {
          paddingVertical: Spacing.md,
          paddingHorizontal: Spacing.lg,
          fontSize: theme.typography.label.large.fontSize,
          borderRadius: BorderRadius.xl,
        };
    }
  };

  const getVariantStyle = () => {
    const colorValue = getColor();
    
    switch (variant) {
      case 'filled':
        return {
          backgroundColor: colorValue,
          borderWidth: 0,
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: colorValue,
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          borderWidth: 0,
        };
      case 'glass':
        return {
          backgroundColor: theme.isDark ? theme.colors.glassDark.medium : theme.colors.glass.medium,
          borderWidth: 1,
          borderColor: theme.isDark ? theme.colors.glassDark.border : theme.colors.glass.border,
        };
    }
  };

  const getTextColor = () => {
    const colorValue = getColor();
    
    switch (variant) {
      case 'filled':
        return '#FFFFFF';
      case 'outlined':
      case 'ghost':
        return colorValue;
      case 'glass':
        return theme.colors.onSurface;
    }
  };

  const handlePressIn = () => {
    setPressed(true);
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  };

  const handlePressOut = () => {
    setPressed(false);
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
      tension: 100,
    }).start();
  };

  const sizeStyle = getSize();
  const variantStyle = getVariantStyle();

  return (
    <Animated.View
      style={[
        {
          transform: [{ scale: scaleAnim }],
          width: fullWidth ? '100%' : 'auto',
          opacity: disabled ? 0.5 : 1,
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        style={({ pressed: isPressed }) => [
          styles.button,
          {
            paddingVertical: sizeStyle.paddingVertical,
            paddingHorizontal: sizeStyle.paddingHorizontal,
            borderRadius: sizeStyle.borderRadius,
            backgroundColor: variantStyle.backgroundColor,
            borderWidth: variantStyle.borderWidth,
            borderColor: variantStyle.borderColor,
            ...Platform.select({
              ios: {
                shadowColor: elevation !== 'none' ? '#000000' : 'transparent',
                shadowOffset: elevation !== 'none' ? { width: 0, height: 2 } : { width: 0, height: 0 },
                shadowOpacity: elevation !== 'none' ? 0.1 : 0,
                shadowRadius: elevation !== 'none' ? 8 : 0,
              },
              android: {
                elevation: elevation === 'none' ? 0 : elevation === 'small' ? 2 : elevation === 'medium' ? 4 : 8,
              },
            }),
          },
          isPressed && styles.pressed,
          style,
        ]}
      >
        <View style={styles.content}>
          {icon && <View style={styles.icon}>{icon}</View>}
          <Text
            style={[
              styles.text,
              {
                fontSize: sizeStyle.fontSize,
                color: getTextColor(),
                fontWeight: '600',
              },
              textStyle,
            ]}
          >
            {children}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: Spacing.sm,
  },
  text: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
});

export default FluidButton;
