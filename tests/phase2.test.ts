import { expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  generateSessionToken,
  hashSessionToken,
  generateShareSlug,
} from "@/server/auth/crypto";
import { BD_DISTRICTS } from "@/domain/districts/bd-64";
import {
  SREDA_CHECKLIST,
  computeChecklistProgress,
} from "@/domain/sreda/checklist";
it("uses independent salts and verifies only matching passwords", async () => {
  const password = generateSessionToken();
  const hash = await hashPassword(password);
  expect(hash).toMatch(/^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
  expect(await hashPassword(password)).not.toBe(hash);
  expect(await verifyPassword(password, hash)).toBe(true);
  expect(await verifyPassword(password + "x", hash)).toBe(false);
  for (const bad of [
    "",
    "scrypt",
    "bad" + hash.slice(3),
    hash.slice(1),
    hash.slice(0, -2),
    hash + "00",
    hash.replace("scrypt", "bcrypt"),
  ])
    expect(await verifyPassword(password, bad)).toBe(false);
});
it("hashes random 256-bit tokens deterministically", () => {
  const token = generateSessionToken();
  expect(token).toMatch(/^[\w-]{43}$/);
  expect(generateSessionToken()).not.toBe(token);
  expect(hashSessionToken(token)).toMatch(/^[a-f0-9]{64}$/);
  expect(hashSessionToken(token)).toBe(hashSessionToken(token));
});
it("creates distinct URL-safe slugs", () => {
  const slugs = Array.from({ length: 100 }, () => generateShareSlug());
  expect(new Set(slugs).size).toBe(100);
  for (const slug of slugs) expect(slug).toMatch(/^[\w-]{16}$/);
});
it("places Rangpur northwest and Sylhet northeast of Dhaka", () => {
  expect(BD_DISTRICTS).toHaveLength(64);
  const district = (code: string) => {
    const d = BD_DISTRICTS.find((d) => d.code === code);
    if (!d) throw Error(code);
    return d;
  };
  const r = district("rangpur"),
    s = district("sylhet"),
    d = district("dhaka");
  expect(r.lat).toBeGreaterThan(Math.max(25.5, d.lat));
  expect(r.lng).toBeLessThan(Math.min(89.6, d.lng));
  expect(s.lng).toBeGreaterThan(Math.max(91.5, d.lng));
  expect(s.lat).toBeGreaterThan(d.lat);
});
it("counts only distinct known checklist entries", () => {
  const ids = SREDA_CHECKLIST.map((i) => i.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(computeChecklistProgress([]).percent).toBe(0);
  expect(computeChecklistProgress(["sid", "sid", "unknown"]).completed).toBe(1);
  expect(computeChecklistProgress(ids).percent).toBe(100);
});
