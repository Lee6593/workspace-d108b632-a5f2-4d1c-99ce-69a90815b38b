// =====================================================================
// ENCRYPTION (AES-256-GCM)
// ---------------------------------------------------------------------
// Customer personal data (phone, address) and order delivery addresses
// are encrypted BEFORE they are written to the database, and decrypted
// only where they are needed (admin pages / the customer's own order).
// The key lives in the ENCRYPTION_KEY environment variable - never in
// the code and never on GitHub.
// =====================================================================

import crypto from "crypto";

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex || hex.length !== 64) {
    throw new Error(
      "ENCRYPTION_KEY is missing or invalid. It must be 64 hex characters (32 bytes). " +
        "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }
  return Buffer.from(hex, "hex");
}

/** Encrypt a plain-text string -> "iv:tag:ciphertext" (all base64). */
export function encrypt(plain: string): string {
  if (!plain) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return [iv.toString("base64"), tag.toString("base64"), encrypted.toString("base64")].join(":");
}

/** Decrypt an encrypted string back to plain text. Returns "" on failure. */
export function decrypt(payload: string | null | undefined): string {
  if (!payload) return "";
  try {
    const [ivB64, tagB64, dataB64] = payload.split(":");
    if (!ivB64 || !tagB64 || !dataB64) return "";
    const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), Buffer.from(ivB64, "base64"));
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()]).toString("utf8");
  } catch {
    // Wrong key or tampered data - never crash a page over one field.
    return "";
  }
}

/** Mask a decrypted value for list views, e.g. "+6****89". */
export function mask(value: string): string {
  if (!value) return "-";
  if (value.length <= 4) return "****";
  return value.slice(0, 2) + "****" + value.slice(-2);
}
