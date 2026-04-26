import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../foundation/ThemeProvider';
import { Spacing, BorderRadius } from '../foundation/spacing';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'small' | 'medium';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: string;
  dot?: boolean;
  style?: ViewStyle;
  maxCount?: number;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'small',
  icon,
  dot = false,
  style,
  maxCount = 99,
}) => {
  const { theme } = useAppTheme();

  const getVariantStyle = () => {
    switch (variant) {
      case 'default':
        return {
          backgroundColor: theme.colors.surfaceVariant,
          color: theme.colors.onSurface,
        };
      case 'primary':
        return {
          backgroundColor: theme.colors.primary,
          color: '#FFFFFF',
        };
      case 'success':
        return {
          backgroundColor: theme.colors.success.main,
          color: '#FFFFFF',
        };
      case 'warning':
        return {
          backgroundColor: theme.colors.warning.main,
          color: '#FFFFFF',
        };
      case 'error':
        return {
          backgroundColor: theme.colors.error.main,
          color: '#FFFFFF',
        };
      case 'info':
        return {
          backgroundColor: theme.colors.info.main,
          color: '#FFFFFF',
        };
    }
  };

  const getSizeStyle = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: 2,
          paddingHorizontal: 6,
          fontSize: 10,
          borderRadius: BorderRadius.sm,
        };
      case 'medium':
        return {
          paddingVertical: 4,
          paddingHorizontal: 8,
          fontSize: 12,
          borderRadius: BorderRadius.md,
        };
    }
  };

  const variantStyle = getVariantStyle();
  const sizeStyle = getSizeStyle();

  const displayContent = () => {
    if (dot) {
      return null;
    }
    
    if (typeof children === 'number' && children > maxCount) {
      return `${maxCount}+`;
    }
    
    return children;
  };

  if (dot) {
    return (
      <View
        style={[
          styles.dot,
          {
            width: size === 'small' ? 6 : 8,
            height: size === 'small' ? 6 : 8,
            backgroundColor: variantStyle.backgroundColor,
          },
          style,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: variantStyle.backgroundColor,
          paddingVertical: sizeStyle.paddingVertical,
          paddingHorizontal: sizeStyle.paddingHorizontal,
          borderRadius: sizeStyle.borderRadius,
        },
        style,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon as any}
          size={sizeStyle.fontSize}
          color={variantStyle.color}
          style={styles.icon}
        />
      )}
      {children && (
        <Text
          style={[
            styles.text,
            {
              fontSize: sizeStyle.fontSize,
              color: variantStyle.color,
              fontWeight: '600',
            },
          ]}
        >
          {displayContent()}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
  },
  icon: {
    marginRight: 4,
  },
  dot: {
    borderRadius: 100,
  },
});

export default Badge;
