export type CipherMode = 'encrypt' | 'decrypt';
export type EncryptionMethod = 'aes-256-gcm' | 'caesar' | 'base64';

const PBKDF2_ITERATIONS = 150_000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12;
const GCM_TAG_MIN_LENGTH = 16;

function assertWebCryptoAvailable(): SubtleCrypto {
  if (
    typeof window === 'undefined' ||
    !window.crypto ||
    !window.crypto.subtle
  ) {
    throw new Error(
      'Web Crypto API is unavailable in this browser context. Ensure you are running over HTTPS or localhost.'
    );
  }
  return window.crypto.subtle;
}

function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const normalized = base64.replace(/\s+/g, '');
  if (!normalized || normalized.length % 4 === 1) {
    throw new Error('Invalid Base64 format. Check that the entire encoded string was pasted.');
  }

  let binary: string;
  try {
    binary = atob(normalized);
  } catch {
    throw new Error('Invalid Base64 characters detected. The input may be corrupted or truncated.');
  }

  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(
  subtle: SubtleCrypto,
  passphrase: string,
  salt: Uint8Array,
  usage: 'encrypt' | 'decrypt'
): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage]
  );
}

export async function encryptAesGcm(
  plaintext: string,
  passphrase: string
): Promise<string> {
  if (!plaintext) {
    throw new Error('Enter a message to encrypt.');
  }
  if (!passphrase) {
    throw new Error('Enter or generate a passphrase for AES-256-GCM encryption.');
  }

  const subtle = assertWebCryptoAvailable();
  const salt = window.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
  const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const key = await deriveAesKey(subtle, passphrase, salt, 'encrypt');

  const encoder = new TextEncoder();
  const encryptedBuffer = await subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    encoder.encode(plaintext)
  );

  const encryptedBytes = new Uint8Array(encryptedBuffer);
  const bundle = new Uint8Array(SALT_LENGTH + IV_LENGTH + encryptedBytes.length);
  bundle.set(salt, 0);
  bundle.set(iv, SALT_LENGTH);
  bundle.set(encryptedBytes, SALT_LENGTH + IV_LENGTH);

  return bytesToBase64(bundle);
}

export async function decryptAesGcm(
  ciphertextBundle: string,
  passphrase: string
): Promise<string> {
  if (!ciphertextBundle.trim()) {
    throw new Error('Paste an encrypted ciphertext bundle to decrypt.');
  }
  if (!passphrase) {
    throw new Error('Enter the passphrase used to encrypt this message.');
  }

  const subtle = assertWebCryptoAvailable();
  const bundle = base64ToBytes(ciphertextBundle);

  if (bundle.length < SALT_LENGTH + IV_LENGTH + GCM_TAG_MIN_LENGTH) {
    throw new Error(
      'Ciphertext bundle is too short or incomplete to be valid AES-256-GCM data.'
    );
  }

  const salt = bundle.slice(0, SALT_LENGTH);
  const iv = bundle.slice(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const ciphertext = bundle.slice(SALT_LENGTH + IV_LENGTH);

  const key = await deriveAesKey(subtle, passphrase, salt, 'decrypt');

  try {
    const decryptedBuffer = await subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext
    );
    const decoder = new TextDecoder('utf-8', { fatal: true });
    return decoder.decode(decryptedBuffer);
  } catch {
    throw new Error(
      'Decryption failed. The passphrase may be incorrect or the ciphertext was modified.'
    );
  }
}

export function generateStrongKey(length = 24): string {
  const charset =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*-_=+?';
  const maxValid = Math.floor(256 / charset.length) * charset.length;
  const result: string[] = [];
  const randomBuffer = new Uint8Array(length * 2);

  while (result.length < length) {
    window.crypto.getRandomValues(randomBuffer);
    for (let i = 0; i < randomBuffer.length && result.length < length; i++) {
      if (randomBuffer[i] < maxValid) {
        result.push(charset[randomBuffer[i] % charset.length]);
      }
    }
  }

  return result.join('');
}

export function caesarTransform(
  text: string,
  shift: number,
  mode: CipherMode
): string {
  if (!text) {
    throw new Error(
      mode === 'encrypt'
        ? 'Enter a message to shift with the Caesar Cipher.'
        : 'Enter ciphertext to reverse with the Caesar Cipher.'
    );
  }

  const normalizedShift = ((Math.trunc(shift) % 26) + 26) % 26;
  const effectiveShift =
    mode === 'encrypt' ? normalizedShift : (26 - normalizedShift) % 26;

  let output = '';
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      output += String.fromCharCode(((code - 65 + effectiveShift) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      output += String.fromCharCode(((code - 97 + effectiveShift) % 26) + 97);
    } else {
      output += text[i];
    }
  }
  return output;
}

export function encodeBase64(text: string): string {
  if (!text) {
    throw new Error('Enter text to encode into Base64.');
  }
  const bytes = new TextEncoder().encode(text);
  return bytesToBase64(bytes);
}

export function decodeBase64(encoded: string): string {
  if (!encoded.trim()) {
    throw new Error('Paste a Base64 string to decode.');
  }
  const bytes = base64ToBytes(encoded);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('Decoded bytes do not form valid UTF-8 text.');
  }
}
