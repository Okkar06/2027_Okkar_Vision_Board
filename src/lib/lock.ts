/**
 * Keeps a casual reader out of a journal. It is not encryption: the goals ship
 * with the site and saved data stays readable in the browser's own tools.
 */
export type Lock = { salt: string; hash: string };

/** Must match scripts/pin.mjs. */
const ITERATIONS = 600_000;

const UNLOCKED_KEY = "vb2027:unlocked";

export async function matchesPin(pin: string, lock: Lock): Promise<boolean> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(pin),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: encoder.encode(lock.salt),
      iterations: ITERATIONS,
    },
    key,
    256,
  );
  const hash = Array.from(new Uint8Array(bits), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return hash === lock.hash;
}

/** The journal open in this tab. Closing the tab forgets it. */
export function readUnlocked(): string | null {
  try {
    return window.sessionStorage.getItem(UNLOCKED_KEY);
  } catch {
    return null;
  }
}

export function saveUnlocked(profileId: string | null) {
  try {
    if (profileId === null) window.sessionStorage.removeItem(UNLOCKED_KEY);
    else window.sessionStorage.setItem(UNLOCKED_KEY, profileId);
  } catch {
    // Storage is blocked: the PIN is asked for again after a reload.
  }
}
