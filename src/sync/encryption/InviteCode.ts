// Invite Code utilities for UI and sharing

import * as Clipboard from 'expo-clipboard';
import { Alert, Share } from 'react-native';
import { keyManager } from './KeyManager';

export interface InviteCodeDisplay {
  fullCode: string;
  words: string[];
  qrData: string;
  shortDisplay: string;
  expiresAt?: Date;
}

/**
 * Format invite code for display
 */
export function formatInviteCode(code: string): InviteCodeDisplay {
  const words = code.split('-');
  const shortDisplay = words.slice(0, 3).join('-') + '-...';
  
  return {
    fullCode: code,
    words,
    qrData: `familyhub://join?code=${encodeURIComponent(code)}`,
    shortDisplay,
  };
}

/**
 * Format invite code with visual grouping
 */
export function formatInviteCodeVisual(code: string): string {
  const words = code.split('-');
  // Group in 3-word chunks for readability
  const groups = [];
  for (let i = 0; i < words.length; i += 3) {
    groups.push(words.slice(i, i + 3).join(' '));
  }
  return groups.join('\n');
}

/**
 * Copy invite code to clipboard
 */
export async function copyInviteCode(code: string): Promise<void> {
  try {
    await Clipboard.setStringAsync(code);
    Alert.alert('Copied!', 'Invite code copied to clipboard');
  } catch (error) {
    console.error('Error copying invite code:', error);
    Alert.alert('Error', 'Could not copy invite code');
  }
}

/**
 * Share invite code via native share sheet
 */
export async function shareInviteCode(code: string): Promise<void> {
  try {
    const formatted = formatInviteCodeVisual(code);
    
    await Share.share({
      message: `Join me on FamilyHub!\n\nUse this invite code to join our family:\n\n${formatted}\n\nOr scan the QR code in the app.`,
      title: 'Join my FamilyHub family',
    });
  } catch (error) {
    console.error('Error sharing invite code:', error);
    Alert.alert('Error', 'Could not share invite code');
  }
}

/**
 * Parse invite code from various input formats
 */
export function parseInviteCode(input: string): string | null {
  // Normalize input
  let normalized = input.toLowerCase().trim();
  
  // Remove extra whitespace and normalize separators
  normalized = normalized.replace(/\s+/g, '-');
  normalized = normalized.replace(/[_+,]/g, '-');
  
  // Remove multiple consecutive separators
  normalized = normalized.replace(/-+/g, '-');
  
  // Remove leading/trailing separators
  normalized = normalized.replace(/^-|-$/g, '');
  
  // Validate
  const words = normalized.split('-');
  if (words.length !== 12) {
    return null;
  }
  
  return normalized;
}

/**
 * Validate invite code with detailed error message
 */
export function validateInviteCodeDetailed(code: string): { valid: boolean; error?: string } {
  if (!code || code.trim() === '') {
    return { valid: false, error: 'Invite code is required' };
  }
  
  const normalized = parseInviteCode(code);
  
  if (!normalized) {
    return { valid: false, error: 'Invite code must contain exactly 12 words' };
  }
  
  const words = normalized.split('-');
  const wordList = getWordList();
  
  for (const word of words) {
    if (!wordList.includes(word)) {
      return { valid: false, error: `Invalid word: "${word}"` };
    }
  }
  
  return { valid: true };
}

/**
 * Get the word list (for validation)
 */
function getWordList(): string[] {
  return [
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
}

/**
 * Generate word suggestions for autocomplete
 */
export function getWordSuggestions(partial: string): string[] {
  const wordList = getWordList();
  const normalized = partial.toLowerCase().trim();
  
  return wordList
    .filter(word => word.startsWith(normalized))
    .slice(0, 5);
}

/**
 * Create invite code UI component props
 */
export function createInviteCodeProps(code: string) {
  const display = formatInviteCode(code);
  
  return {
    code,
    display,
    onCopy: () => copyInviteCode(code),
    onShare: () => shareInviteCode(code),
  };
}

/**
 * Join family helper with error handling
 */
export async function joinFamilyWithCode(code: string): Promise<{ success: boolean; error?: string }> {
  const validation = validateInviteCodeDetailed(code);
  
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }
  
  const normalized = parseInviteCode(code);
  if (!normalized) {
    return { success: false, error: 'Invalid invite code format' };
  }
  
  try {
    const result = await keyManager.joinFamily(normalized);
    
    if (!result.success) {
      return { success: false, error: 'Could not join family. Code may be invalid.' };
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error joining family:', error);
    return { success: false, error: 'An unexpected error occurred' };
  }
}

// Export all utilities
export default {
  formatInviteCode,
  formatInviteCodeVisual,
  copyInviteCode,
  shareInviteCode,
  parseInviteCode,
  validateInviteCodeDetailed,
  getWordSuggestions,
  createInviteCodeProps,
  joinFamilyWithCode,
};
