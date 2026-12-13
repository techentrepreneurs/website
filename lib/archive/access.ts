import { cookies } from "next/headers";

/**
 * Who may read the retired-company archive. ARCHIVE_ACCESS:
 * - "off" (default): the archive does not exist on the site.
 * - "members": verified server members, after signing in with Discord.
 * - "public": anyone.
 */
export type ArchiveAccess = "off" | "members" | "public";

export const GUILD_ID = "1176974285131223091";
export const SESSION_COOKIE = "ts_archive";
const SESSION_DAYS = 30;

export function archiveAccess(): ArchiveAccess {
  const mode = process.env.ARCHIVE_ACCESS;
  return mode === "members" || mode === "public" ? mode : "off";
}

/** Roles that count as a verified member (comma-separated ids). */
export function memberRoleIds() {
  return (process.env.ARCHIVE_MEMBER_ROLE_IDS ?? "").split(",").map((id) => id.trim()).filter(Boolean);
}

/** Whether archived files (images, videos, avatars) have somewhere to be served from. */
export function hasFileStore() {
  const env = process.env;
  return Boolean(
    env.ARCHIVE_FILES_URL ||
      env.ARCHIVE_FILES_DIR ||
      (env.ARCHIVE_S3_ENDPOINT && env.ARCHIVE_S3_BUCKET && env.ARCHIVE_S3_KEY_ID && env.ARCHIVE_S3_SECRET)
  );
}

const encoder = new TextEncoder();

async function hmac(value: string) {
  const secret = process.env.ARCHIVE_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("ARCHIVE_SESSION_SECRET must be at least 32 characters");
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Buffer.from(signature).toString("base64url");
}

/** A signed cookie value naming the member and when it expires. */
export async function signSession(userId: string) {
  const value = `${userId}.${Date.now() + SESSION_DAYS * 86_400_000}`;
  return { value: `${value}.${await hmac(value)}`, maxAge: SESSION_DAYS * 86_400 };
}

async function verifySession(token: string | undefined) {
  if (!token) return null;
  const [userId, expires, signature] = token.split(".");
  if (!userId || !expires || !signature || Number(expires) < Date.now()) return null;
  const expected = await hmac(`${userId}.${expires}`);
  return expected === signature ? userId : null;
}

/** Whether this request may see the archive. Members mode reads the session cookie. */
export async function canRead() {
  const mode = archiveAccess();
  if (mode === "public") return true;
  if (mode === "off") return false;
  const store = await cookies();
  return Boolean(await verifySession(store.get(SESSION_COOKIE)?.value));
}
