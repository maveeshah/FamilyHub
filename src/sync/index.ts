// Sync Module
// End-to-end encrypted family data synchronization

// Encryption layer
export {
  KeyManager,
  keyManager,
  CryptoEngine,
  cryptoEngine,
  formatInviteCode,
  formatInviteCodeVisual,
  copyInviteCode,
  shareInviteCode,
  parseInviteCode,
  validateInviteCodeDetailed,
  getWordSuggestions,
  joinFamilyWithCode,
} from './encryption';

export type { EncryptedPayload, InviteCodeDisplay } from './encryption';

// Transport layer
export { SyncEngine, syncEngine } from './transport/SyncEngine';
export { OfflineQueue, offlineQueue } from './transport/OfflineQueue';
export type { 
  QueuedChange,
  SyncState,
  SyncResult,
  EncryptedSyncPayload 
} from './transport/SyncEngine';

// Context
export { SyncProvider, useSync } from './SyncContext';
