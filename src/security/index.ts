// Security Layer
// Biometric authentication and secure storage

export { BiometricProvider, useBiometric } from './BiometricContext';
export { default as AppLock } from './AppLock';
export { default as SensitiveDataMask } from './SensitiveDataMask';
export { 
  default as SecureStorage,
  STORAGE_KEYS,
  generateEncryptionKey,
  deriveKeyFromPassword,
  storeEncrypted,
  retrieveDecrypted,
  setItem,
  getItem,
  deleteItem,
  setObject,
  getObject,
  setEncryptedObject,
  getDecryptedObject,
} from './SecureStorage';
