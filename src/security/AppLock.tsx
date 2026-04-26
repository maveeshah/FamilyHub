import React, { useEffect } from 'react';
import { View, StyleSheet, Modal, AppState, AppStateStatus } from 'react-native';
import { Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useBiometric } from './BiometricContext';
import { GlassCard } from '../components/atoms/GlassCard';
import { FluidButton } from '../components/atoms/FluidButton';
import { useAppTheme } from '../components/foundation/ThemeProvider';
import { Spacing } from '../components/foundation/spacing';

interface AppLockProps {
  children: React.ReactNode;
}

export const AppLock: React.FC<AppLockProps> = ({ children }) => {
  const { theme } = useAppTheme();
  const { 
    isBiometricEnabled, 
    isAppLocked, 
    authenticate, 
    lockApp 
  } = useBiometric();

  // Lock app when going to background
  useEffect(() => {
    if (!isBiometricEnabled) return;

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background') {
        lockApp();
      }
    });

    return () => subscription.remove();
  }, [isBiometricEnabled, lockApp]);

  // Handle unlock attempt
  const handleUnlock = async () => {
    await authenticate('Unlock FamilyHub');
  };

  // If biometrics not enabled, just show children
  if (!isBiometricEnabled) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      
      <Modal
        visible={isAppLocked}
        transparent={true}
        animationType="fade"
        presentationStyle="overFullScreen"
        statusBarTranslucent
      >
        <View style={[styles.overlay, { backgroundColor: theme.colors.background }]}>
          <GlassCard
            intensity="light"
            elevation="large"
            borderRadius="xxl"
            style={styles.card}
          >
            <View style={styles.iconContainer}>
              <View
                style={[
                  styles.iconBackground,
                  { backgroundColor: theme.colors.primaryContainer },
                ]}
              >
                <Ionicons
                  name="lock-closed"
                  size={48}
                  color={theme.colors.primary}
                />
              </View>
            </View>

            <Text style={[styles.title, { color: theme.colors.onSurface }]}>
              App Locked
            </Text>

            <Text
              style={[
                styles.subtitle,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Use biometrics to unlock FamilyHub
            </Text>

            <View style={styles.buttonContainer}>
              <FluidButton
                onPress={handleUnlock}
                variant="filled"
                size="large"
                fullWidth
              >
                Unlock with Biometrics
              </FluidButton>
            </View>

            <Text
              style={[
                styles.hint,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              Your data is protected and secure
            </Text>
          </GlassCard>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.screen.padding,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    padding: Spacing.xl,
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: Spacing.lg,
  },
  iconBackground: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    marginBottom: Spacing.md,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
  },
});

export default AppLock;
