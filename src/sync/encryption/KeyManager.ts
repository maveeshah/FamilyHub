import * as Crypto from 'expo-crypto';
import { STORAGE_KEYS, SecureStorage } from '../../security';

// Word list for readable invite codes (BIP39-inspired, simplified)
const WORD_LIST = [
  'apple', 'beach', 'cloud', 'dance', 'eagle', 'flame', 'grape', 'heart',
  'island', 'jewel', 'kite', 'lemon', 'melon', 'night', 'ocean', 'pearl',
  'quiet', 'river', 'sunny', 'tiger', 'unity', 'violet', 'water', 'zebra',
  'amber', 'bloom', 'crisp', 'dream', 'ember', 'frost', 'gleam', 'honey',
  'ideal', 'jolly', 'koala', 'lucky', 'magic', 'noble', 'olive', 'peace',
  'queen', 'rose', 'smile', 'tulip', 'urban', 'voice', 'wisdom', 'youth',
  'anchor', 'blaze', 'coral', 'dove', 'echo', 'fable', 'garden', 'harbor',
  'ice', 'jade', 'karma', 'lunar', 'mist', 'nebula', 'orbit', 'pulse',
  'quest', 'rain', 'star', 'twilight', 'universe', 'vision', 'wave', 'zenith'
];

const PBKDF2_ITERATIONS = 100000;
const KEY_LENGTH = 32; // 256 bits
const SALT_LENGTH = 16; // 128 bits

/**
 * Key Manager - Handles family key generation, derivation, and storage
 * 
 * Flow:
 * 1. Creator generates invite code (12 random words)
 * 2. Family key is derived from invite code using PBKDF2
 * 3. Joiner enters same invite code → derives same key
 * 4. All data encrypted with this symmetric key
 */
export class KeyManager {
  private static instance: KeyManager;
  private cachedFamilyKey: Uint8Array | null = null;
  private familyId: string | null = null;

  private constructor() {}

  static getInstance(): KeyManager {
    if (!KeyManager.instance) {
      KeyManager.instance = new KeyManager();
    }
    return KeyManager.instance;
  }

  /**
   * Generate a random invite code (12 words)
   */
  async generateInviteCode(): Promise<string> {
    const indices = new Uint8Array(12);
    
    // Generate random indices
    for (let i = 0; i < 12; i++) {
      const randomBytes = await Crypto.getRandomBytesAsync(1);
      indices[i] = randomBytes[0] % WORD_LIST.length;
    }

    // Convert to words
    const words = Array.from(indices).map(idx => WORD_LIST[idx]);
    return words.join('-');
  }

  /**
   * Validate an invite code format
   */
  validateInviteCode(code: string): boolean {
    const words = code.toLowerCase().split('-');
    
    // Must be 12 words
    if (words.length !== 12) {
      return false;
    }

    // All words must be in word list
    for (const word of words) {
      if (!WORD_LIST.includes(word)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Derive family key from invite code using PBKDF2-like derivation
   */
  async deriveKeyFromInviteCode(inviteCode: string): Promise<Uint8Array> {
    // Generate salt from familyId hash (first 8 chars of SHA256)
    const codeHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      inviteCode
    );
    const salt = codeHash.substring(0, SALT_LENGTH * 2); // 32 hex chars = 16 bytes

    // PBKDF2-like iteration
    let keyMaterial = inviteCode + salt;
    
    for (let i = 0; i < PBKDF2_ITERATIONS; i++) {
      keyMaterial = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        keyMaterial
      );
    }

    // Convert hex to bytes
    const keyBytes = new Uint8Array(KEY_LENGTH);
    for (let i = 0; i < KEY_LENGTH; i++) {
      keyBytes[i] = parseInt(keyMaterial.substring(i * 2, i * 2 + 2), 16);
    }

    return keyBytes;
  }

  /**
   * Generate family ID from invite code (hashed, not reversible)
   */
  async generateFamilyId(inviteCode: string): Promise<string> {
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      inviteCode + 'family_salt_v1'
    );
    return hash.substring(0, 32); // First 16 bytes as hex
  }

  /**
   * Initialize family with new invite code
   * Returns: { inviteCode, familyId }
   */
  async createFamily(): Promise<{ inviteCode: string; familyId: string }> {
    const inviteCode = await this.generateInviteCode();
    const familyId = await this.generateFamilyId(inviteCode);
    const familyKey = await this.deriveKeyFromInviteCode(inviteCode);

    // Store securely
    await this.storeFamilyKey(familyKey, familyId);
    await SecureStorage.setItem(STORAGE_KEYS.FAMILY_KEY, Buffer.from(familyKey).toString('base64'));

    this.cachedFamilyKey = familyKey;
    this.familyId = familyId;

    return { inviteCode, familyId };
  }

  /**
   * Join existing family with invite code
   */
  async joinFamily(inviteCode: string): Promise<{ familyId: string; success: boolean }> {
    // Validate code
    if (!this.validateInviteCode(inviteCode)) {
      return { familyId: '', success: false };
    }

    const familyId = await this.generateFamilyId(inviteCode);
    const familyKey = await this.deriveKeyFromInviteCode(inviteCode);

    // Store securely
    await this.storeFamilyKey(familyKey, familyId);
    await SecureStorage.setItem(STORAGE_KEYS.FAMILY_KEY, Buffer.from(familyKey).toString('base64'));

    this.cachedFamilyKey = familyKey;
    this.familyId = familyId;

    return { familyId, success: true };
  }

  /**
   * Store family key securely
   */
  private async storeFamilyKey(key: Uint8Array, familyId: string): Promise<void> {
    const keyBase64 = Buffer.from(key).toString('base64');
    await SecureStorage.setItem(STORAGE_KEYS.FAMILY_KEY, keyBase64);
    await SecureStorage.setItem('family_id', familyId);
  }

  /**
   * Load family key from secure storage
   */
  async loadFamilyKey(): Promise<Uint8Array | null> {
    if (this.cachedFamilyKey) {
      return this.cachedFamilyKey;
    }

    const keyBase64 = await SecureStorage.getItem(STORAGE_KEYS.FAMILY_KEY);
    if (!keyBase64) {
      return null;
    }

    const key = Buffer.from(keyBase64, 'base64');
    this.cachedFamilyKey = new Uint8Array(key);
    
    this.familyId = await SecureStorage.getItem('family_id');
    
    return this.cachedFamilyKey;
  }

  /**
   * Get current family ID
   */
  async getFamilyId(): Promise<string | null> {
    if (this.familyId) {
      return this.familyId;
    }

    this.familyId = await SecureStorage.getItem('family_id');
    return this.familyId;
  }

  /**
   * Clear cached key (logout/security)
   */
  async clearKey(): Promise<void> {
    this.cachedFamilyKey = null;
    this.familyId = null;
    await SecureStorage.deleteItem(STORAGE_KEYS.FAMILY_KEY);
    await SecureStorage.deleteItem('family_id');
  }

  /**
   * Check if user has joined a family
   */
  async hasFamily(): Promise<boolean> {
    const familyId = await this.getFamilyId();
    return !!familyId;
  }

  /**
   * Get family key as base64 string for crypto operations
   */
  async getKeyBase64(): Promise<string | null> {
    const key = await this.loadFamilyKey();
    if (!key) return null;
    return Buffer.from(key).toString('base64');
  }
}

// Export singleton instance
export const keyManager = KeyManager.getInstance();
export default KeyManager;
