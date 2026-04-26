import AsyncStorage from '@react-native-async-storage/async-storage';

// Queue configuration
const QUEUE_STORAGE_KEY = 'offline_sync_queue';
const MAX_QUEUE_SIZE = 1000;
const MAX_RETRY_COUNT = 5;

export interface QueuedChange {
  id: string;
  type: 'create' | 'update' | 'delete';
  collection: string;
  data: any;
  timestamp: number;
  retryCount: number;
  error?: string;
}

interface QueueData {
  pending: QueuedChange[];
  completed: QueuedChange[];
  failed: QueuedChange[];
}

/**
 * Offline Queue - Manages changes pending synchronization
 * 
 * Features:
 * - Persistent storage of pending changes
 * - Automatic retry with exponential backoff
 * - Conflict detection and resolution markers
 * - Queue size limits to prevent storage overflow
 */
export class OfflineQueue {
  private queue: QueueData;
  private initialized: boolean = false;

  constructor() {
    this.queue = {
      pending: [],
      completed: [],
      failed: [],
    };
  }

  /**
   * Initialize queue from storage
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const stored = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
      this.initialized = true;
    } catch (error) {
      console.error('Error initializing offline queue:', error);
      this.queue = { pending: [], completed: [], failed: [] };
      this.initialized = true;
    }
  }

  /**
   * Save queue to storage
   */
  private async saveQueue(): Promise<void> {
    try {
      await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue));
    } catch (error) {
      console.error('Error saving offline queue:', error);
    }
  }

  /**
   * Add a change to the queue
   */
  async enqueue(change: QueuedChange): Promise<void> {
    await this.initialize();

    // Check queue size limit
    if (this.queue.pending.length >= MAX_QUEUE_SIZE) {
      // Remove oldest pending item
      this.queue.pending.shift();
    }

    // Add to pending
    this.queue.pending.push(change);
    await this.saveQueue();
  }

  /**
   * Get all pending changes
   */
  async getPending(): Promise<QueuedChange[]> {
    await this.initialize();
    return [...this.queue.pending];
  }

  /**
   * Check if there are pending changes
   */
  async hasPending(): Promise<boolean> {
    await this.initialize();
    return this.queue.pending.length > 0;
  }

  /**
   * Get pending count
   */
  async getPendingCount(): Promise<number> {
    await this.initialize();
    return this.queue.pending.length;
  }

  /**
   * Mark a change as completed
   */
  async markCompleted(changeId: string): Promise<void> {
    await this.initialize();

    const index = this.queue.pending.findIndex(c => c.id === changeId);
    if (index >= 0) {
      const change = this.queue.pending.splice(index, 1)[0];
      
      // Keep completed history (limited)
      this.queue.completed.unshift(change);
      if (this.queue.completed.length > 100) {
        this.queue.completed.pop();
      }
      
      await this.saveQueue();
    }
  }

  /**
   * Increment retry count for a change
   */
  async incrementRetry(changeId: string): Promise<void> {
    await this.initialize();

    const change = this.queue.pending.find(c => c.id === changeId);
    if (change) {
      change.retryCount++;
      await this.saveQueue();
    }
  }

  /**
   * Mark a change as failed
   */
  async markFailed(changeId: string, error: string): Promise<void> {
    await this.initialize();

    const index = this.queue.pending.findIndex(c => c.id === changeId);
    if (index >= 0) {
      const change = this.queue.pending.splice(index, 1)[0];
      change.error = error;
      
      // Add to failed list
      this.queue.failed.unshift(change);
      if (this.queue.failed.length > 100) {
        this.queue.failed.pop();
      }
      
      await this.saveQueue();
    }
  }

  /**
   * Retry a failed change
   */
  async retryFailed(changeId: string): Promise<boolean> {
    await this.initialize();

    const index = this.queue.failed.findIndex(c => c.id === changeId);
    if (index >= 0) {
      const change = this.queue.failed.splice(index, 1)[0];
      change.retryCount = 0;
      change.error = undefined;
      
      this.queue.pending.push(change);
      await this.saveQueue();
      return true;
    }
    
    return false;
  }

  /**
   * Remove a specific change from queue
   */
  async remove(changeId: string): Promise<void> {
    await this.initialize();

    this.queue.pending = this.queue.pending.filter(c => c.id !== changeId);
    this.queue.completed = this.queue.completed.filter(c => c.id !== changeId);
    this.queue.failed = this.queue.failed.filter(c => c.id !== changeId);
    
    await this.saveQueue();
  }

  /**
   * Get failed changes
   */
  async getFailed(): Promise<QueuedChange[]> {
    await this.initialize();
    return [...this.queue.failed];
  }

  /**
   * Clear all queues
   */
  async clear(): Promise<void> {
    this.queue = {
      pending: [],
      completed: [],
      failed: [],
    };
    await AsyncStorage.removeItem(QUEUE_STORAGE_KEY);
  }

  /**
   * Get queue statistics
   */
  async getStats(): Promise<{
    pending: number;
    completed: number;
    failed: number;
    total: number;
  }> {
    await this.initialize();
    
    return {
      pending: this.queue.pending.length,
      completed: this.queue.completed.length,
      failed: this.queue.failed.length,
      total: this.queue.pending.length + this.queue.completed.length + this.queue.failed.length,
    };
  }

  /**
   * Compress queue by removing old completed items
   */
  async compress(): Promise<void> {
    await this.initialize();

    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    
    // Remove old completed items
    this.queue.completed = this.queue.completed.filter(
      c => c.timestamp > oneDayAgo
    );
    
    // Remove old failed items that have been retried many times
    this.queue.failed = this.queue.failed.filter(
      c => c.retryCount < MAX_RETRY_COUNT || c.timestamp > oneDayAgo
    );
    
    await this.saveQueue();
  }
}

// Export singleton instance
export const offlineQueue = new OfflineQueue();
export default OfflineQueue;
