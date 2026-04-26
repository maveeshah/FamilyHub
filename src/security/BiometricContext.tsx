import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as LocalAuthentication from 'expo-local-authentication';
import { Platform } from 'react-native';
import SecureStorage, { STORAGE_KEYS } from './SecureStorage';

// Grace period in milliseconds (5 minutes)
const AUTH_GRACE_PERIOD = 5 * 60 * 1000;

interface BiometricContextType {
  // State
  isBiometricAvailable: boolean;
  isBiometricEnabled: boolean;
  isAppLocked: boolean;
  isAuthenticated: boolean;
  biometricType: LocalAuthentication.AuthenticationType | null;
  
  // Actions
  enableBiometric: () => Promise<boolean>;
  disableBiometric: () => Promise<void>;
  authenticate: (reason?: string) => Promise<boolean>;
  lockApp: () => void;
  unlockApp: () => void;
  
  // Sensitive data protection
  isSensitiveTabLocked: boolean;
  authenticateForSensitiveData: () => Promise<boolean>;
}

const BiometricContext = createContext<BiometricContextType | undefined>(undefined);

export const useBiometric = () => {
  const context = useContext(BiometricContext);
  if (!context) {
    throw new Error('useBiometric must be used within BiometricProvider');
  }
  return context;
};

interface BiometricProviderProps {
  children: React.ReactNode;
  enableAppLock?: boolean;
}

export const BiometricProvider: React.FC<BiometricProviderProps> = ({
  children,
  enableAppLock = true,
}) => {
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [isAppLocked, setIsAppLocked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [biometricType, setBiometricType] = useState<LocalAuthentication.AuthenticationType | null>(null);
  const [isSensitiveTabLocked, setIsSensitiveTabLocked] = useState(true);
  const [lastAuthTime, setLastAuthTime] = useState<number | null>(null);

  // Check biometric availability on mount
  useEffect(() => {
    checkBiometricAvailability();
    loadBiometricSettings();
  }, []);

  // Check if within grace period
  const isWithinGracePeriod = useCallback(() => {
    if (!lastAuthTime) return false;
    return Date.now() - lastAuthTime < AUTH_GRACE_PERIOD;
  }, [lastAuthTime]);

  // Check biometric hardware availability
  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      
      if (compatible && enrolled) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        setIsBiometricAvailable(true);
        setBiometricType(types[0] || null);
      } else {
        setIsBiometricAvailable(false);
      }
    } catch (error) {
      console.error('Error checking biometric availability:', error);
      setIsBiometricAvailable(false);
    }
  };

  // Load saved biometric settings
  const loadBiometricSettings = async () => {
    try {
      const enabled = await SecureStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
      const lastAuth = await SecureStorage.getItem(STORAGE_KEYS.BIOMETRIC_LAST_AUTH);
      
      if (enabled === 'true') {
        setIsBiometricEnabled(true);
        if (enableAppLock) {
          setIsAppLocked(true);
          setIsAuthenticated(false);
        }
      }
      
      if (lastAuth) {
        setLastAuthTime(parseInt(lastAuth, 10));
      }
    } catch (error) {
      console.error('Error loading biometric settings:', error);
    }
  };

  // Enable biometric authentication
  const enableBiometric = async (): Promise<boolean> => {
    if (!isBiometricAvailable) {
      return false;
    }

    try {
      // Test authentication to verify it's working
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Enable Biometric Lock',
        cancelLabel: 'Cancel',
        disableDeviceFallback: true,
      });

      if (result.success) {
        await SecureStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, 'true');
        setIsBiometricEnabled(true);
        setLastAuthTime(Date.now());
        await SecureStorage.setItem(STORAGE_KEYS.BIOMETRIC_LAST_AUTH, Date.now().toString());
        
        if (enableAppLock) {
          setIsAppLocked(false);
          setIsAuthenticated(true);
        }
        
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error enabling biometric:', error);
      return false;
    }
  };

  // Disable biometric authentication
  const disableBiometric = async () => {
    try {
      await SecureStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, 'false');
      await SecureStorage.deleteItem(STORAGE_KEYS.BIOMETRIC_LAST_AUTH);
      setIsBiometricEnabled(false);
      setLastAuthTime(null);
      setIsAppLocked(false);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Error disabling biometric:', error);
    }
  };

  // Authenticate user with biometrics
  const authenticate = async (reason?: string): Promise<boolean> => {
    if (!isBiometricEnabled || !isBiometricAvailable) {
      setIsAuthenticated(true);
      setIsAppLocked(false);
      return true;
    }

    // Check grace period
    if (isWithinGracePeriod()) {
      setIsAuthenticated(true);
      setIsAppLocked(false);
      return true;
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason || 'Authenticate',
        cancelLabel: 'Cancel',
        fallbackLabel: 'Use Passcode',
        disableDeviceFallback: false,
      });

      if (result.success) {
        const now = Date.now();
        setLastAuthTime(now);
        await SecureStorage.setItem(STORAGE_KEYS.BIOMETRIC_LAST_AUTH, now.toString());
        setIsAuthenticated(true);
        setIsAppLocked(false);
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Error during authentication:', error);
      return false;
    }
  };

  // Authenticate for sensitive data
  const authenticateForSensitiveData = async (): Promise<boolean> => {
    // Always require fresh auth for sensitive data
    if (!isBiometricEnabled || !isBiometricAvailable) {
      setIsSensitiveTabLocked(false);
      return true;
    }

    const result = await authenticate('Access Sensitive Data');
    if (result) {
      setIsSensitiveTabLocked(false);
    }
    return result;
  };

  // Lock the app
  const lockApp = () => {
    if (isBiometricEnabled) {
      setIsAppLocked(true);
      setIsAuthenticated(false);
    }
  };

  // Unlock the app (manual unlock for testing/debugging)
  const unlockApp = () => {
    setIsAppLocked(false);
    setIsAuthenticated(true);
    const now = Date.now();
    setLastAuthTime(now);
    SecureStorage.setItem(STORAGE_KEYS.BIOMETRIC_LAST_AUTH, now.toString()).catch(console.error);
  };

  // Lock sensitive tab when leaving
  useEffect(() => {
    if (isBiometricEnabled) {
      setIsSensitiveTabLocked(true);
    }
  }, [isBiometricEnabled]);

  return (
    <BiometricContext.Provider
      value={{
        isBiometricAvailable,
        isBiometricEnabled,
        isAppLocked,
        isAuthenticated,
        biometricType,
        enableBiometric,
        disableBiometric,
        authenticate,
        lockApp,
        unlockApp,
        isSensitiveTabLocked,
        authenticateForSensitiveData,
      }}
    >
      {children}
    </BiometricContext.Provider>
  );
};

export default BiometricContext;
