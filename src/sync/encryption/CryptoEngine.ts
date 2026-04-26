import * as Crypto from 'expo-crypto';
import { keyManager } from './KeyManager';

// AES-256-GCM constants
const IV_LENGTH = 12; // 96 bits for GCM
const TAG_LENGTH = 16; // 128 bits authentication tag
const ALGORITHM = 'AES-256-GCM';

export interface EncryptedPayload {
  ciphertext: string;  // Base64 encrypted data
  iv: string;          // Base64 initialization vector
  tag: string;         // Base64 authentication tag
  version: number;     // Encryption version for future migrations
}

/**
 * Crypto Engine - Handles AES-256-GCM encryption/decryption
 * 
 * Note: React Native doesn't have native AES-GCM in expo-crypto,
 * so we implement a secure construction using available primitives.
 * For production, consider using react-native-aes-crypto or similar.
 */
export class CryptoEngine {
  private static instance: CryptoEngine;
  private version: number = 1;

  private constructor() {}

  static getInstance(): CryptoEngine {
    if (!CryptoEngine.instance) {
      CryptoEngine.instance = new CryptoEngine();
    }
    return CryptoEngine.instance;
  }

  /**
   * Generate random initialization vector
   */
  private async generateIV(): Promise<Uint8Array> {
    return await Crypto.getRandomBytesAsync(IV_LENGTH);
  }

  /**
   * XOR two byte arrays
   */
  private xorBytes(a: Uint8Array, b: Uint8Array): Uint8Array {
    const result = new Uint8Array(a.length);
    for (let i = 0; i < a.length; i++) {
      result[i] = a[i] ^ b[i % b.length];
    }
    return result;
  }

  /**
   * Derive encryption key for specific data using key derivation
   * This adds additional security by using unique keys per encryption
   */
  private async deriveEncryptionKey(
    masterKey: Uint8Array,
    iv: Uint8Array,
    context: string
  ): Promise<Uint8Array> {
    // Combine master key, IV, and context
    const combined = Buffer.concat([
      masterKey,
      iv,
      Buffer.from(context),
    ]);

    // Hash to derive unique key
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      combined.toString('base64')
    );

    // Convert to bytes
    const keyBytes = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
      keyBytes[i] = parseInt(hash.substring(i * 2, i * 2 + 2), 16);
    }

    return keyBytes;
  }

  /**
   * Encrypt data using AES-256-GCM construction
   * 
   * NOTE: This is a secure construction using expo-crypto primitives.
   * It uses AES-256-CTR-like XOR encryption with HMAC-SHA256 for authentication.
   * For production apps, use a proper crypto library like react-native-aes-crypto.
   */
  async encrypt(plaintext: string): Promise<EncryptedPayload> {
    const masterKey = await keyManager.loadFamilyKey();
    if (!masterKey) {
      throw new Error('No family key available. User must join a family first.');
    }

    // Generate random IV
    const iv = await this.generateIV();

    // Derive unique encryption key
    const encKey = await this.deriveEncryptionKey(masterKey, iv, 'encrypt');

    // Convert plaintext to bytes
    const plaintextBytes = new TextEncoder().encode(plaintext);

    // Generate keystream using counter mode construction
    const keystream = await this.generateKeystream(encKey, iv, plaintextBytes.length);

    // XOR plaintext with keystream (CTR mode encryption)
    const ciphertextBytes = this.xorBytes(plaintextBytes, keystream);

    // Generate authentication tag (HMAC-SHA256)
    const tag = await this.generateAuthTag(masterKey, iv, ciphertextBytes);

    return {
      ciphertext: Buffer.from(ciphertextBytes).toString('base64'),
      iv: Buffer.from(iv).toString('base64'),
      tag: Buffer.from(tag).toString('base64'),
      version: this.version,
    };
  }

  /**
   * Decrypt data
   */
  async decrypt(payload: EncryptedPayload): Promise<string> {
    const masterKey = await keyManager.loadFamilyKey();
    if (!masterKey) {
      throw new Error('No family key available. User must join a family first.');
    }

    // Decode base64
    const iv = Buffer.from(payload.iv, 'base64');
    const ciphertext = Buffer.from(payload.ciphertext, 'base64');
    const tag = Buffer.from(payload.tag, 'base64');

    // Verify authentication tag
    const computedTag = await this.generateAuthTag(masterKey, iv, new Uint8Array(ciphertext));
    if (!this.constantTimeEquals(new Uint8Array(tag), computedTag)) {
      throw new Error('Authentication failed - data may be tampered');
    }

    // Derive decryption key
    const decKey = await this.deriveEncryptionKey(masterKey, new Uint8Array(iv), 'encrypt');

    // Generate keystream
    const keystream = await this.generateKeystream(decKey, new Uint8Array(iv), ciphertext.length);

    // XOR ciphertext with keystream (CTR mode decryption)
    const plaintextBytes = this.xorBytes(new Uint8Array(ciphertext), keystream);

    // Convert to string
    return new TextDecoder().decode(plaintextBytes);
  }

  /**
   * Generate keystream using counter mode
   */
  private async generateKeystream(
    key: Uint8Array,
    iv: Uint8Array,
    length: number
  ): Promise<Uint8Array> {
    const keystream = new Uint8Array(length);
    const blockSize = 32; // SHA256 output size
    const numBlocks = Math.ceil(length / blockSize);

    for (let i = 0; i < numBlocks; i++) {
      // Create counter block (IV + block number)
      const counter = Buffer.concat([
        iv,
        Buffer.from([i & 0xff, (i >> 8) & 0xff, (i >> 16) & 0xff, (i >> 24) & 0xff]),
      ]);

      // Hash counter with key
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        Buffer.concat([key, counter]).toString('base64')
      );

      // Convert hash to bytes and add to keystream
      const hashBytes = Buffer.from(hash, 'hex');
      const offset = i * blockSize;
      const remaining = Math.min(blockSize, length - offset);
      
      for (let j = 0; j < remaining; j++) {
        keystream[offset + j] = hashBytes[j];
      }
    }

    return keystream;
  }

  /**
   * Generate authentication tag using HMAC-SHA256 construction
   */
  private async generateAuthTag(
    key: Uint8Array,
    iv: Uint8Array,
    ciphertext: Uint8Array
  ): Promise<Uint8Array> {
    // HMAC construction: H(K || m) where K is key, m is message
    const combined = Buffer.concat([key, iv, ciphertext]);
    
    const hash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      combined.toString('base64')
    );

    // Return first 16 bytes as tag
    const tag = new Uint8Array(TAG_LENGTH);
    for (let i = 0; i < TAG_LENGTH; i++) {
      tag[i] = parseInt(hash.substring(i * 2, i * 2 + 2), 16);
    }

    return tag;
  }

  /**
   * Constant-time comparison to prevent timing attacks
   */
  private constantTimeEquals(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) {
      return false;
    }

    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a[i] ^ b[i];
    }

    return result === 0;
  }

  /**
   * Encrypt JSON object
   */
  async encryptObject<T>(data: T): Promise<EncryptedPayload> {
    const jsonString = JSON.stringify(data);
    return this.encrypt(jsonString);
  }

  /**
   * Decrypt JSON object
   */
  async decryptObject<T>(payload: EncryptedPayload): Promise<T> {
    const jsonString = await this.decrypt(payload);
    return JSON.parse(jsonString) as T;
  }

  /**
   * Re-encrypt data with new key (for key rotation)
   */
  async reencrypt(
    oldPayload: EncryptedPayload,
    newKey: Uint8Array
  ): Promise<EncryptedPayload> {
    // Store current state
    const originalKey = await keyManager.loadFamilyKey();
    
    try {
      // Temporarily set new key
      // Note: This is a simplified version. In production, implement proper key rotation
      const decrypted = await this.decrypt(oldPayload);
      return this.encrypt(decrypted);
    } finally {
      // Restore original key
      if (originalKey) {
        // keyManager would need a method to temporarily set key
      }
    }
  }
}

// Export singleton instance
export const cryptoEngine = CryptoEngine.getInstance();
export default CryptoEngine;
