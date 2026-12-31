import { describe, expect, it } from "vitest";

import { formatBytes, slugify } from "../src/utils";

describe("formatBytes", () => {
  it("formats common magnitudes", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(1024 * 1024)).toBe("1 MB");
  });

  it("never emits 'undefined' for magnitudes beyond TB", () => {
    expect(formatBytes(1024 ** 5)).not.toContain("undefined");
    expect(formatBytes(1024 ** 6)).not.toContain("undefined");
  });

  it("never emits 'NaN'/'undefined' for non-positive input", () => {
    expect(formatBytes(-5)).not.toMatch(/NaN|undefined/);
    expect(formatBytes(0.5)).not.toMatch(/NaN|undefined/);
  });
});

describe("slugify", () => {
  it("does not end in a hyphen after truncation at a word boundary", () => {
    const slug = slugify("a".repeat(99) + " b");
    expect(slug.endsWith("-")).toBe(false);
    expect(slug.length).toBeLessThanOrEqual(100);
  });

  it("still slugifies normal input", () => {
    expect(slugify("Hello World")).toBe("hello-world");
    expect(slugify("  Trim Me  ")).toBe("trim-me");
  });

  // Project names use the slug as a uniqueness key and as part of Docker and
  // host names. ASCII-only \w strips non-ASCII letters, so distinct names used
  // to collapse to the same slug and all-non-Latin names became an empty slug.
  it("gives names that differ only in non-ASCII letters distinct slugs (#2276)", () => {
    const tokyo = slugify("東京 Docs 5f69d0");
    const osaka = slugify("大阪 Docs 5f69d0");
    expect(tokyo).not.toBe(osaka);
    expect(tokyo).toMatch(/^[a-z0-9][a-z0-9-]*$/);
    expect(osaka).toMatch(/^[a-z0-9][a-z0-9-]*$/);

    const cafeAcute = slugify("Café 5f69d0");
    const cafeGrave = slugify("Cafè 5f69d0");
    expect(cafeAcute).not.toBe(cafeGrave);
  });

  it("never returns an empty slug for a non-empty name (#2276)", () => {
    const slug = slugify("日本語のドキュメント");
    expect(slug.length).toBeGreaterThan(0);
    expect(slug).toMatch(/^[a-z0-9][a-z0-9-]*$/);
  });

  it("keeps ASCII-only output unchanged and stays stable and bounded (#2276)", () => {
    // ASCII punctuation is stripped exactly as before, with no suffix.
    expect(slugify("Hello, World!")).toBe("hello-world");
    // A dropped accented letter disambiguates instead of silently vanishing.
    expect(slugify("Café")).not.toBe("caf");

    const once = slugify("東京 Docs");
    expect(slugify("東京 Docs")).toBe(once);
    expect(once.length).toBeLessThanOrEqual(100);
    // The result is pure ASCII, so slugifying it again leaves it unchanged.
    expect(slugify(once)).toBe(once);
  });
});
