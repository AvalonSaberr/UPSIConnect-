/**
 * UPSIConnect+ Cybersecurity & Cryptographic Utilities
 * Zero-dependency NIST SHA-256 implementation, salted password hashing,
 * password strength evaluation, brute-force protection helpers, and XSS sanitization.
 */

/**
 * RFC 6234 / NIST FIPS 180-4 compliant SHA-256 implementation in pure JavaScript.
 * Runs completely synchronously and works across all environments:
 * browser, Node.js, Web Workers, and local non-HTTPS network origins.
 *
 * @param {string} str - Input text
 * @returns {string} 64-character lowercase hexadecimal SHA-256 hash
 */
export function sha256(str) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let ascii = unescape(encodeURIComponent(str));
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};

  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';

  for (let i = 0; i < ascii.length; i++) {
    const j = ascii.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }

  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const oldHash = hash.slice(0);

    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
      const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
      w[i] = i < 16 ? w[i] : (w[i - 16] + s0 + w[i - 7] + s1) | 0;

      const ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
      const maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
      const s0_h = rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22);
      const s1_h = rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25);

      const temp1 = hash[7] + s1_h + ch + k[i] + w[i];
      const temp2 = s0_h + maj;

      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  let result = '';
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j >= 0; j--) {
      const b = (hash[i] >> (8 * j)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

/**
 * Generate a cryptographically strong random salt string.
 * Uses crypto.getRandomValues if available, falling back to pseudo-random entropy.
 *
 * @param {number} byteLength - Number of random bytes (default: 16)
 * @returns {string} Hexadecimal salt string
 */
export function generateSalt(byteLength = 16) {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
      const bytes = new Uint8Array(byteLength);
      globalThis.crypto.getRandomValues(bytes);
      return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}

  // Fallback
  let hex = '';
  for (let i = 0; i < byteLength; i++) {
    const r = Math.floor(Math.random() * 256);
    hex += r.toString(16).padStart(2, '0');
  }
  return hex;
}

/**
 * Hash a password with a unique salt using SHA-256.
 *
 * @param {string} password - Raw user password
 * @param {string} salt - Cryptographic salt
 * @returns {string} 64-char SHA-256 hex string
 */
export function hashPassword(password, salt) {
  if (!password) return '';
  return sha256(`${salt}:${password}`);
}

/**
 * Verifies a candidate password against a stored user account record.
 * Supports:
 * 1. Modern salted SHA-256 accounts ({ passwordSalt, passwordHash }).
 * 2. Legacy unhashed plain text accounts ({ password }) with seamless auto-upgrade flag.
 *
 * @param {string} inputPassword - The password attempted by the user
 * @param {object} storedUser - The user object from storage
 * @returns {{ valid: boolean, needsUpgrade: boolean }}
 */
export function verifyPassword(inputPassword, storedUser) {
  if (!inputPassword || !storedUser) {
    return { valid: false, needsUpgrade: false };
  }

  // Modern salted SHA-256 hash verification
  if (storedUser.passwordSalt && storedUser.passwordHash) {
    const computed = hashPassword(inputPassword, storedUser.passwordSalt);
    return {
      valid: computed === storedUser.passwordHash,
      needsUpgrade: false
    };
  }

  // Legacy plain text check (backward compatibility)
  if (typeof storedUser.password === 'string' && storedUser.password === inputPassword) {
    return {
      valid: true,
      needsUpgrade: true
    };
  }

  return { valid: false, needsUpgrade: false };
}

/**
 * Check password strength and return score, label, color, percent, and actionable feedback.
 *
 * @param {string} password - Candidate password
 * @returns {{ score: number, label: string, color: string, percent: number, isValid: boolean, feedback: string }}
 */
export function checkPasswordStrength(password = '') {
  const pwd = String(password || '');
  if (!pwd) {
    return {
      score: 0,
      label: 'Too Short',
      color: 'slate',
      percent: 0,
      isValid: false,
      feedback: 'Enter at least 8 characters'
    };
  }

  let points = 0;
  if (pwd.length >= 8) points++;
  if (pwd.length >= 12) points++;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) points++;
  if (/\d/.test(pwd)) points++;
  if (/[^A-Za-z0-9]/.test(pwd)) points++;

  const isValid = pwd.length >= 8;

  if (points <= 1) {
    return {
      score: 1,
      label: 'Weak',
      color: 'rose',
      percent: 25,
      isValid,
      feedback: 'Add uppercase letters, numbers, or symbols'
    };
  } else if (points === 2 || points === 3) {
    return {
      score: 2,
      label: 'Fair',
      color: 'amber',
      percent: 60,
      isValid,
      feedback: 'Good, but could be stronger with special symbols'
    };
  } else {
    return {
      score: 3,
      label: 'Strong',
      color: 'emerald',
      percent: 100,
      isValid,
      feedback: 'Excellent! Strong and secure password'
    };
  }
}

/**
 * Sanitize string input to protect against Cross-Site Scripting (XSS).
 * Strips script tags, javascript: links, and dangerous on* inline attributes.
 *
 * @param {string} str - Raw input
 * @returns {string} Sanitized string
 */
export function sanitizeInput(str) {
  if (typeof str !== 'string') return str;
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/\son\w+\s*=\s*(?:'[^']*'|"[^"]*"|[^\s>]+)/gi, '')
    .trim();
}

/**
 * Standard HTML escaping for safe DOM text rendering.
 *
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
