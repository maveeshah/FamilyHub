import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppState, AppStateStatus, NetInfo } from 'react-native';
import { syncEngine, SyncState, SyncResult } from './transport/SyncEngine';

interface SyncContextType {
  // State
  syncState: SyncState;
  isOnline: boolean;
  lastSyncFormatted: string | null;
  
  // Actions
  performSync: () => Promise<SyncResult>;
  forceSync: () => Promise<SyncResult>;
  setOnlineStatus: (online: boolean) => void;
  
  // Utilities
  formatLastSync: (timestamp: number | null) => string | null;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) {
    throw new Error('useSync must be used within SyncProvider');
  }
  return context;
};

interface SyncProviderProps {
  children: React.ReactNode;
  autoSync?: boolean;
}

export const SyncProvider: React.FC<SyncProviderProps> = ({
  children,
  autoSync = true,
}) => {
  const [syncState, setSyncState] = useState<SyncState>(syncEngine.getState());
  const [isOnline, setIsOnline] = useState(true);

  // Subscribe to sync state changes
  useEffect(() => {
    const unsubscribe = syncEngine.subscribe((state) => {
      setSyncState(state);
    });

    return () => unsubscribe();
  }, []);

  // Initialize sync engine
  useEffect(() => {
    syncEngine.initialize();

    return () => {
      syncEngine.stopPeriodicSync();
    };
  }, []);

  // Handle app state changes (background/foreground)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // App came to foreground - trigger sync
        if (autoSync) {
          syncEngine.performSync();
        }
      }
    });

    return () => subscription.remove();
  }, [autoSync]);

  // Handle network state changes
  useEffect(() => {
    // Note: NetInfo requires @react-native-community/netinfo
    // For now, we assume online unless explicitly set offline
    const handleNetworkChange = (isConnected: boolean) => {
      setIsOnline(isConnected);
      syncEngine.setOnlineStatus(isConnected);
    };

    // Placeholder for network detection
    // In production, use NetInfo.addEventListener

    return () => {
      // Cleanup network listener
    };
  }, []);

  // Format last sync timestamp
  const formatLastSync = useCallback((timestamp: number | null): string | null => {
    if (!timestamp) return null;

    const now = Date.now();
    const diff = now - timestamp;

    // Less than 1 minute
    if (diff < 60 * 1000) {
      return 'Just now';
    }

    // Less than 1 hour
    if (diff < 60 * 60 * 1000) {
      const minutes = Math.floor(diff / (60 * 1000));
      return `${minutes}m ago`;
    }

    // Less than 1 day
    if (diff < 24 * 60 * 60 * 1000) {
      const hours = Math.floor(diff / (60 * 60 * 1000));
      return `${hours}h ago`;
    }

    // More than 1 day
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    return `${days}d ago`;
  }, []);

  const lastSyncFormatted = formatLastSync(syncState.lastSyncAt);

  // Perform sync
  const performSync = useCallback(async (): Promise<SyncResult> => {
    return syncEngine.performSync();
  }, []);

  // Force immediate sync
  const forceSync = useCallback(async (): Promise<SyncResult> => {
    return syncEngine.forceSync();
  }, []);

  // Set online status manually
  const setOnlineStatus = useCallback((online: boolean): void => {
    setIsOnline(online);
    syncEngine.setOnlineStatus(online);
  }, []);

  const value: SyncContextType = {
    syncState,
    isOnline,
    lastSyncFormatted,
    performSync,
    forceSync,
    setOnlineStatus,
    formatLastSync,
  };

  return (
    <SyncContext.Provider value={value}>
      {children}
    </SyncContext.Provider>
  );
};

export default SyncContext;
