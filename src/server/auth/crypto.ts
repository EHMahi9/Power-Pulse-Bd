import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 64, { N: 16384 }, (err, key) =>
      err ? reject(err) : resolve(key),
    ),
  );
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return [
    "scrypt",
    salt.toString("hex"),
    (await derive(password, salt)).toString("hex"),
  ].join("$");
}
export async function verifyPassword(password: string, storedHash: string) {
  if (typeof storedHash !== "string" || storedHash.length !== 168) return false;
  const [, salt, key] =
    /^scrypt\$([a-f0-9]{32})\$([a-f0-9]{128})$/.exec(storedHash) ?? [];
  if (!salt || !key) return false;
  return timingSafeEqual(
    await derive(password, Buffer.from(salt, "hex")),
    Buffer.from(key, "hex"),
  );
}
export const generateSessionToken = () => randomBytes(32).toString("base64url");
export const hashSessionToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");
export const generateShareSlug = () => randomBytes(12).toString("base64url");
