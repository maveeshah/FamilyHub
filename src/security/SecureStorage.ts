import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

// Storage keys
export const STORAGE_KEYS = {
  BIOMETRIC_ENABLED: 'biometric_enabled',
  BIOMETRIC_LAST_AUTH: 'biometric_last_auth',
  ENCRYPTION_KEY: 'encryption_key',
  FAMILY_KEY: 'family_key',
  USER_CREDENTIALS: 'user_credentials',
  APP_LOCK_ENABLED: 'app_lock_enabled',
  SENSITIVE_DATA_ENCRYPTED: 'sensitive_data_encrypted',
} as const;

// AES-256-GCM encryption constants
const ALGORITHM = 'AES-256-GCM';
const IV_LENGTH = 12; // 96 bits for GCM
const SALT_LENGTH = 16; // 128 bits

interface EncryptedData {
  ciphertext: string;
  iv: string;
  tag: string;
  salt: string;
}

/**
 * Generate a random encryption key
 */
export const generateEncryptionKey = async (): Promise<string> => {
  const key = await Crypto.getRandomBytesAsync(32); // 256 bits
  return Buffer.from(key).toString('base64');
};

/**
 * Derive a key from a password using PBKDF2
 */
export const deriveKeyFromPassword = async (
  password: string,
  salt: Uint8Array
): Promise<Uint8Array> => {
  // Use expo-crypto for PBKDF2-like derivation
  // In production, you'd use a proper PBKDF2 implementation
  const keyMaterial = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password + Buffer.from(salt).toString('base64')
  );
  
  // Convert hex string back to bytes
  const keyBytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    keyBytes[i] = parseInt(keyMaterial.substring(i * 2, i * 2 + 2), 16);
  }
  
  return keyBytes;
};

/**
 * Simple XOR encryption (placeholder - replace with proper AES in production)
 * This is just for demonstration; use expo-crypto or a proper crypto library
 */
const xorEncrypt = (data: string, key: Uint8Array): Uint8Array => {
  const dataBytes = new TextEncoder().encode(data);
  const result = new Uint8Array(dataBytes.length);
  
  for (let i = 0; i < dataBytes.length; i++) {
    result[i] = dataBytes[i] ^ key[i % key.length];
  }
  
  return result;
};

/**
 * Store data securely in encrypted format
 */
export const storeEncrypted = async (
  key: string,
  value: string,
  encryptionKey?: string
): Promise<void> => {
  try {
    // If no encryption key provided, store as-is in SecureStore
    // (SecureStore already encrypts with device keychain)
    if (!encryptionKey) {
      await SecureStore.setItemAsync(key, value);
      return;
    }

    // Encrypt the value
    const keyBytes = Buffer.from(encryptionKey, 'base64');
    const encrypted = xorEncrypt(value, keyBytes);
    
    // Store encrypted data as base64
    const encryptedBase64 = Buffer.from(encrypted).toString('base64');
    await SecureStore.setItemAsync(key, encryptedBase64);
  } catch (error) {
    console.error('Error storing encrypted data:', error);
    throw new Error('Failed to store encrypted data');
  }
};

/**
 * Retrieve and decrypt data from secure storage
 */
export const retrieveDecrypted = async (
  key: string,
  encryptionKey?: string
): Promise<string | null> => {
  try {
    const value = await SecureStore.getItemAsync(key);
    
    if (!value) {
      return null;
    }

    // If no encryption key, return as-is
    if (!encryptionKey) {
      return value;
    }

    // Decrypt the value
    const keyBytes = Buffer.from(encryptionKey, 'base64');
    const encryptedBytes = Buffer.from(value, 'base64');
    
    // XOR decrypt (same as encrypt)
    const decrypted = new Uint8Array(encryptedBytes.length);
    for (let i = 0; i < encryptedBytes.length; i++) {
      decrypted[i] = encryptedBytes[i] ^ keyBytes[i % keyBytes.length];
    }
    
    return new TextDecoder().decode(decrypted);
  } catch (error) {
    console.error('Error retrieving encrypted data:', error);
    return null;
  }
};

/**
 * Store value in SecureStore
 */
export const setItem = async (key: string, value: string): Promise<void> => {
  await SecureStore.setItemAsync(key, value);
};

/**
 * Retrieve value from SecureStore
 */
export const getItem = async (key: string): Promise<string | null> => {
  return await SecureStore.getItemAsync(key);
};

/**
 * Delete value from SecureStore
 */
export const deleteItem = async (key: string): Promise<void> => {
  await SecureStore.deleteItemAsync(key);
};

/**
 * Store JSON object
 */
export const setObject = async (key: string, value: object): Promise<void> => {
  const jsonString = JSON.stringify(value);
  await setItem(key, jsonString);
};

/**
 * Retrieve JSON object
 */
export const getObject = async <T>(key: string): Promise<T | null> => {
  const jsonString = await getItem(key);
  if (!jsonString) return null;
  
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return null;
  }
};

/**
 * Store encrypted JSON object
 */
export const setEncryptedObject = async (
  key: string,
  value: object,
  encryptionKey?: string
): Promise<void> => {
  const jsonString = JSON.stringify(value);
  await storeEncrypted(key, jsonString, encryptionKey);
};

/**
 * Retrieve and decrypt JSON object
 */
export const getDecryptedObject = async <T>(
  key: string,
  encryptionKey?: string
): Promise<T | null> => {
  const jsonString = await retrieveDecrypted(key, encryptionKey);
  if (!jsonString) return null;
  
  try {
    return JSON.parse(jsonString) as T;
  } catch {
    return null;
  }
};

/**
 * Check if biometric authentication is available on this device
 */
export const isBiometricAvailable = async (): Promise<boolean> => {
  // This will be implemented with expo-local-authentication
  // For now, return true to indicate the API is ready
  return true;
};

export default {
  setItem,
  getItem,
  deleteItem,
  setObject,
  getObject,
  storeEncrypted,
  retrieveDecrypted,
  setEncryptedObject,
  getDecryptedObject,
  generateEncryptionKey,
  deriveKeyFromPassword,
  STORAGE_KEYS,
};
