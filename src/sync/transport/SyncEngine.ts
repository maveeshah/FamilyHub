import AsyncStorage from '@react-native-async-storage/async-storage';
import { cryptoEngine, EncryptedPayload, keyManager } from '../encryption';
import { OfflineQueue, QueuedChange } from './OfflineQueue';

// Sync configuration
const SYNC_INTERVAL = 30000; // 30 seconds
const SYNC_CONFLICT_RETRY = 3;

export interface SyncState {
  lastSyncAt: number | null;
  isSyncing: boolean;
  hasPendingChanges: boolean;
  isOnline: boolean;
  lastError: string | null;
}

export interface SyncResult {
  success: boolean;
  changesPushed: number;
  changesPulled: number;
  conflicts: number;
  error?: string;
}

export interface EncryptedSyncPayload {
  familyId: string;
  deviceId: string;
  encryptedData: EncryptedPayload;
  timestamp: number;
  version: number;
}

/**
 * Sync Engine - Handles offline-first data synchronization
 * 
 * Architecture:
 * 1. All local changes are stored immediately (responsive UI)
 * 2. Changes are queued for sync (OfflineQueue)
 * 3. SyncEngine periodically pushes/pulls encrypted data
 * 4. Conflict resolution handles concurrent edits
 */
export class SyncEngine {
  private static instance: SyncEngine;
  private syncState: SyncState;
  private offlineQueue: OfflineQueue;
  private syncInterval: NodeJS.Timeout | null = null;
  private listeners: Set<(state: SyncState) => void> = new Set();
  private currentVersion: number = 1;

  private constructor() {
    this.syncState = {
      lastSyncAt: null,
      isSyncing: false,
      hasPendingChanges: false,
      isOnline: true, // Assume online initially
      lastError: null,
    };
    this.offlineQueue = new OfflineQueue();
  }

  static getInstance(): SyncEngine {
    if (!SyncEngine.instance) {
      SyncEngine.instance = new SyncEngine();
    }
    return SyncEngine.instance;
  }

  /**
   * Initialize sync engine
   */
  async initialize(): Promise<void> {
    await this.offlineQueue.initialize();
    await this.loadState();
    this.startPeriodicSync();
  }

  /**
   * Load sync state from storage
   */
  private async loadState(): Promise<void> {
    try {
      const stateJson = await AsyncStorage.getItem('sync_state');
      if (stateJson) {
        const savedState = JSON.parse(stateJson);
        this.syncState = {
          ...this.syncState,
          ...savedState,
          isSyncing: false, // Reset syncing on app start
        };
      }
    } catch (error) {
      console.error('Error loading sync state:', error);
    }
  }

  /**
   * Save sync state to storage
   */
  private async saveState(): Promise<void> {
    try {
      await AsyncStorage.setItem('sync_state', JSON.stringify(this.syncState));
    } catch (error) {
      console.error('Error saving sync state:', error);
    }
  }

  /**
   * Start periodic sync
   */
  private startPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(() => {
      if (this.syncState.isOnline && !this.syncState.isSyncing) {
        this.performSync();
      }
    }, SYNC_INTERVAL);
  }

  /**
   * Stop periodic sync
   */
  stopPeriodicSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Subscribe to sync state changes
   */
  subscribe(callback: (state: SyncState) => void): () => void {
    this.listeners.add(callback);
    callback(this.syncState); // Initial state

    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Notify listeners of state change
   */
  private notifyListeners(): void {
    this.listeners.forEach(callback => callback(this.syncState));
    this.saveState();
  }

  /**
   * Set online/offline status
   */
  setOnlineStatus(isOnline: boolean): void {
    if (this.syncState.isOnline !== isOnline) {
      this.syncState.isOnline = isOnline;
      this.notifyListeners();

      if (isOnline) {
        // Trigger sync when coming back online
        this.performSync();
      }
    }
  }

  /**
   * Queue a local change for sync
   */
  async queueChange(
    type: 'create' | 'update' | 'delete',
    collection: string,
    data: any
  ): Promise<void> {
    const change: QueuedChange = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      collection,
      data,
      timestamp: Date.now(),
      retryCount: 0,
    };

    await this.offlineQueue.enqueue(change);
    
    this.syncState.hasPendingChanges = true;
    this.notifyListeners();

    // Try to sync immediately if online
    if (this.syncState.isOnline && !this.syncState.isSyncing) {
      this.performSync();
    }
  }

  /**
   * Perform sync operation
   */
  async performSync(): Promise<SyncResult> {
    if (this.syncState.isSyncing) {
      return {
        success: false,
        changesPushed: 0,
        changesPulled: 0,
        conflicts: 0,
        error: 'Sync already in progress',
      };
    }

    const familyId = await keyManager.getFamilyId();
    if (!familyId) {
      return {
        success: false,
        changesPushed: 0,
        changesPulled: 0,
        conflicts: 0,
        error: 'Not part of a family',
      };
    }

    this.syncState.isSyncing = true;
    this.syncState.lastError = null;
    this.notifyListeners();

    let result: SyncResult = {
      success: false,
      changesPushed: 0,
      changesPulled: 0,
      conflicts: 0,
    };

    try {
      // Step 1: Push local changes
      const pushResult = await this.pushChanges();
      result.changesPushed = pushResult.pushed;
      result.conflicts += pushResult.conflicts;

      // Step 2: Pull remote changes
      const pullResult = await this.pullChanges();
      result.changesPulled = pullResult.pulled;
      result.conflicts += pullResult.conflicts;

      // Step 3: Update sync state
      this.syncState.lastSyncAt = Date.now();
      this.syncState.hasPendingChanges = await this.offlineQueue.hasPending();
      this.syncState.isSyncing = false;
      result.success = true;

      this.notifyListeners();
    } catch (error) {
      console.error('Sync error:', error);
      this.syncState.isSyncing = false;
      this.syncState.lastError = error instanceof Error ? error.message : 'Unknown error';
      result.error = this.syncState.lastError;
      this.notifyListeners();
    }

    return result;
  }

  /**
   * Push local changes to server
   */
  private async pushChanges(): Promise<{ pushed: number; conflicts: number }> {
    const pending = await this.offlineQueue.getPending();
    let pushed = 0;
    let conflicts = 0;

    for (const change of pending) {
      try {
        // Encrypt the change data
        const encryptedPayload = await cryptoEngine.encryptObject({
          change,
          timestamp: Date.now(),
        });

        // Prepare sync payload
        const syncPayload: EncryptedSyncPayload = {
          familyId: (await keyManager.getFamilyId())!,
          deviceId: await this.getDeviceId(),
          encryptedData: encryptedPayload,
          timestamp: Date.now(),
          version: this.currentVersion++,
        };

        // Send to server (placeholder - implement actual API call)
        const success = await this.sendToServer(syncPayload);

        if (success) {
          await this.offlineQueue.markCompleted(change.id);
          pushed++;
        } else {
          // Retry logic
          if (change.retryCount < SYNC_CONFLICT_RETRY) {
            await this.offlineQueue.incrementRetry(change.id);
          } else {
            await this.offlineQueue.markFailed(change.id, 'Max retries exceeded');
            conflicts++;
          }
        }
      } catch (error) {
        console.error('Error pushing change:', error);
        await this.offlineQueue.incrementRetry(change.id);
      }
    }

    return { pushed, conflicts };
  }

  /**
   * Pull remote changes from server
   */
  private async pullChanges(): Promise<{ pulled: number; conflicts: number }> {
    // Placeholder - implement actual API call
    // In a real implementation, this would:
    // 1. Fetch encrypted payloads from server
    // 2. Decrypt each payload
    // 3. Merge with local data
    // 4. Handle conflicts

    return { pulled: 0, conflicts: 0 };
  }

  /**
   * Send encrypted payload to server
   */
  private async sendToServer(payload: EncryptedSyncPayload): Promise<boolean> {
    // TODO: Implement actual API call
    // For now, simulate success
    console.log('Sending to server:', payload.familyId, payload.version);
    return true;
  }

  /**
   * Get device ID (generate if not exists)
   */
  private async getDeviceId(): Promise<string> {
    let deviceId = await AsyncStorage.getItem('device_id');
    if (!deviceId) {
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await AsyncStorage.setItem('device_id', deviceId);
    }
    return deviceId;
  }

  /**
   * Force immediate sync
   */
  async forceSync(): Promise<SyncResult> {
    return this.performSync();
  }

  /**
   * Get current sync state
   */
  getState(): SyncState {
    return { ...this.syncState };
  }

  /**
   * Clear all sync data (logout)
   */
  async clearAll(): Promise<void> {
    this.stopPeriodicSync();
    await this.offlineQueue.clear();
    await AsyncStorage.removeItem('sync_state');
    await AsyncStorage.removeItem('device_id');
    
    this.syncState = {
      lastSyncAt: null,
      isSyncing: false,
      hasPendingChanges: false,
      isOnline: true,
      lastError: null,
    };
    
    this.listeners.clear();
  }
}

// Export singleton instance
export const syncEngine = SyncEngine.getInstance();
export default SyncEngine;
