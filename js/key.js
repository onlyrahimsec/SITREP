// My GitHub key, sealed on my own device.
// At rest it is encrypted with a passphrase (PBKDF2, then AES-GCM). Once opened, it lives in this tab only.
// It is a fine-grained key that can change the contents of this one public repository and nothing else.
const SEALED = "track-key",
  OPEN = "track-open",
  ROUNDS = 600000;
const bytes = (text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
const text = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)));

async function wrap(passphrase, salt) {
  const raw = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, [
    "deriveKey"
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ROUNDS },
    raw,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export const looksRight = (key) => /^github_pat_[A-Za-z0-9_]{40,}$/.test(key);
export const isSealed = () => Boolean(localStorage.getItem(SEALED));
export const current = () => sessionStorage.getItem(OPEN);
export const lock = () => sessionStorage.removeItem(OPEN);
export function forget() {
  lock();
  localStorage.removeItem(SEALED);
}

export async function seal(key, passphrase) {
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await wrap(passphrase, salt),
    new TextEncoder().encode(key)
  );
  localStorage.setItem(SEALED, JSON.stringify({ v: 1, salt: text(salt), iv: text(iv), data: text(data) }));
  sessionStorage.setItem(OPEN, key);
}

// Gives true, or false for a wrong passphrase.
export async function unlock(passphrase) {
  const box = JSON.parse(localStorage.getItem(SEALED));
  try {
    const data = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes(box.iv) },
      await wrap(passphrase, bytes(box.salt)),
      bytes(box.data)
    );
    sessionStorage.setItem(OPEN, new TextDecoder().decode(data));
    return true;
  } catch {
    return false;
  }
}
