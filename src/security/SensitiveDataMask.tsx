import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useBiometric } from './BiometricContext';
import { useAppTheme } from '../components/foundation/ThemeProvider';
import { Spacing, BorderRadius } from '../components/foundation/spacing';

interface SensitiveDataMaskProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  icon?: string;
}

export const SensitiveDataMask: React.FC<SensitiveDataMaskProps> = ({
  children,
  title = 'Sensitive Data',
  subtitle = 'Tap to authenticate and view',
  icon = 'finger-print',
}) => {
  const { theme } = useAppTheme();
  const { isSensitiveTabLocked, authenticateForSensitiveData } = useBiometric();

  const handleUnlock = async () => {
    await authenticateForSensitiveData();
  };

  // If biometrics not enabled or not locked, show children
  if (!isSensitiveTabLocked) {
    return <>{children}</>;
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={handleUnlock}
        activeOpacity={0.8}
      >
        <View
          style={[
            styles.mask,
            {
              backgroundColor: theme.isDark
                ? 'rgba(0, 0, 0, 0.7)'
                : 'rgba(255, 255, 255, 0.9)',
              borderRadius: BorderRadius.xl,
              borderWidth: 1,
              borderColor: theme.colors.outline,
            },
          ]}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: theme.colors.primaryContainer },
            ]}
          >
            <Ionicons
              name={icon as any}
              size={32}
              color={theme.colors.primary}
            />
          </View>

          <Text
            style={[
              styles.title,
              { color: theme.colors.onSurface },
            ]}
          >
            {title}
          </Text>

          <Text
            style={[
              styles.subtitle,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {subtitle}
          </Text>

          <View style={styles.buttonContainer}>
            <View
              style={[
                styles.button,
                { backgroundColor: theme.colors.primary },
              ]}
            >
              <Text style={styles.buttonText}>Unlock</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  mask: {
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: Spacing.sm,
  },
  button: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SensitiveDataMask;
