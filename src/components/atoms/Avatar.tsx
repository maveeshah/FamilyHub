import React from 'react';
import { View, StyleSheet, Image, ViewStyle } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../foundation/ThemeProvider';
import { Spacing } from '../foundation/spacing';

type AvatarSize = 'small' | 'medium' | 'large' | 'xlarge';
type AvatarVariant = 'circle' | 'rounded' | 'square';

interface AvatarProps {
  name?: string;
  imageUrl?: string;
  size?: AvatarSize;
  variant?: AvatarVariant;
  backgroundColor?: string;
  textColor?: string;
  icon?: string;
  iconColor?: string;
  status?: 'online' | 'offline' | 'away' | 'busy';
  style?: ViewStyle;
  border?: boolean;
}

const sizeMap = {
  small: Spacing.avatar.small,
  medium: Spacing.avatar.medium,
  large: Spacing.avatar.large,
  xlarge: Spacing.avatar.xlarge,
};

const fontSizeMap = {
  small: 14,
  medium: 18,
  large: 24,
  xlarge: 36,
};

const statusColors = {
  online: '#4CAF50',
  offline: '#9E9E9E',
  away: '#FF9800',
  busy: '#F44336',
};

export const Avatar: React.FC<AvatarProps> = ({
  name,
  imageUrl,
  size = 'medium',
  variant = 'circle',
  backgroundColor,
  textColor,
  icon,
  iconColor,
  status,
  style,
  border = false,
}) => {
  const { theme } = useAppTheme();

  const size = sizeMap[size];
  const fontSize = fontSizeMap[size];

  const getBorderRadius = () => {
    switch (variant) {
      case 'circle': return size / 2;
      case 'rounded': return size / 4;
      case 'square': return 8;
    }
  };

  const getInitials = () => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  };

  const bgColor = backgroundColor || theme.colors.primaryContainer;
  const txtColor = textColor || theme.colors.onPrimaryContainer;

  return (
    <View style={[{ position: 'relative' }, style]}>
      <View
        style={[
          styles.container,
          {
            width: size,
            height: size,
            borderRadius: getBorderRadius(),
            backgroundColor: imageUrl ? 'transparent' : bgColor,
            borderWidth: border ? 2 : 0,
            borderColor: theme.colors.surface,
          },
        ]}
      >
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={[
              styles.image,
              {
                width: size,
                height: size,
                borderRadius: getBorderRadius(),
              },
            ]}
          />
        ) : icon ? (
          <Ionicons name={icon as any} size={fontSize} color={iconColor || txtColor} />
        ) : (
          <Text style={[styles.text, { fontSize, color: txtColor, fontWeight: '600' }]}>
            {getInitials()}
          </Text>
        )}
      </View>
      {status && (
        <View
          style={[
            styles.status,
            {
              width: size / 4,
              height: size / 4,
              borderRadius: size / 8,
              backgroundColor: statusColors[status],
              borderWidth: 2,
              borderColor: theme.colors.surface,
            },
          ]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    resizeMode: 'cover',
  },
  text: {
    textAlign: 'center',
  },
  status: {
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
});

export default Avatar;
