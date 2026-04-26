import React, { useState } from 'react';
import { Pressable, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../foundation/ThemeProvider';
import { Spacing, BorderRadius } from '../foundation/spacing';

type ChipVariant = 'filled' | 'outlined' | 'glass';
type ChipSize = 'small' | 'medium';
type ChipColor = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';

interface ChipProps {
  label: string;
  onPress?: () => void;
  onRemove?: () => void;
  selected?: boolean;
  disabled?: boolean;
  variant?: ChipVariant;
  size?: ChipSize;
  color?: ChipColor;
  icon?: string;
  style?: ViewStyle;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  onPress,
  onRemove,
  selected = false,
  disabled = false,
  variant = 'filled',
  size = 'small',
  color = 'default',
  icon,
  style,
}) => {
  const { theme } = useAppTheme();
  const [scaleAnim] = useState(new Animated.Value(1));

  const getColorStyle = () => {
    switch (color) {
      case 'default':
        return {
          main: theme.colors.onSurface,
          container: theme.colors.surfaceVariant,
        };
      case 'primary':
        return {
          main: theme.colors.primary,
          container: theme.colors.primaryContainer,
        };
      case 'success':
        return {
          main: theme.colors.success.main,
          container: theme.colors.success.light,
        };
      case 'warning':
        return {
          main: theme.colors.warning.main,
          container: theme.colors.warning.light,
        };
      case 'error':
        return {
          main: theme.colors.error.main,
          container: theme.colors.error.light,
        };
      case 'info':
        return {
          main: theme.colors.info.main,
          container: theme.colors.info.light,
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          height: 28,
          paddingHorizontal: Spacing.sm,
          fontSize: 12,
          iconSize: 14,
        };
      case 'medium':
        return {
          height: 36,
          paddingHorizontal: Spacing.md,
          fontSize: 14,
          iconSize: 18,
        };
    }
  };

  const getVariantStyle = (colorStyle: ReturnType<typeof getColorStyle>) => {
    if (selected) {
      return {
        backgroundColor: colorStyle.main,
        borderColor: colorStyle.main,
        textColor: '#FFFFFF',
      };
    }

    switch (variant) {
      case 'filled':
        return {
          backgroundColor: colorStyle.container,
          borderColor: 'transparent',
          textColor: colorStyle.main,
        };
      case 'outlined':
        return {
          backgroundColor: 'transparent',
          borderColor: colorStyle.main,
          textColor: colorStyle.main,
        };
      case 'glass':
        return {
          backgroundColor: theme.isDark ? theme.colors.glassDark.medium : theme.colors.glass.medium,
          borderColor: theme.isDark ? theme.colors.glassDark.border : theme.colors.glass.border,
          textColor: theme.colors.onSurface,
        };
    }
  };

  const handlePressIn = () => {
    if (onPress) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
        friction: 8,
      }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
  };

  const colorStyle = getColorStyle();
  const sizeStyle = getSizeStyle();
  const variantStyle = getVariantStyle(colorStyle);

  const ChipContent = (
    <View
      style={[
        styles.container,
        {
          height: sizeStyle.height,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          borderRadius: sizeStyle.height / 2,
          backgroundColor: variantStyle.backgroundColor,
          borderWidth: 1,
          borderColor: variantStyle.borderColor,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon as any}
          size={sizeStyle.iconSize}
          color={variantStyle.textColor}
          style={styles.leftIcon}
        />
      )}
      <Text
        style={[
          styles.label,
          {
            fontSize: sizeStyle.fontSize,
            color: variantStyle.textColor,
            fontWeight: '500',
          },
        ]}
      >
        {label}
      </Text>
      {onRemove && (
        <Pressable
          onPress={onRemove}
          style={styles.removeButton}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Ionicons
            name="close-circle"
            size={sizeStyle.iconSize}
            color={variantStyle.textColor}
          />
        </Pressable>
      )}
    </View>
  );

  if (!onPress) {
    return ChipContent;
  }

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
      >
        {ChipContent}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  label: {
    textAlign: 'center',
  },
  leftIcon: {
    marginRight: 4,
  },
  removeButton: {
    marginLeft: 4,
  },
});

export default Chip;
