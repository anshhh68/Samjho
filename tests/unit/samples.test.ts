import { describe, expect, it } from "vitest";
import { buildSample, SAMPLE_KEYS } from "@/fixtures/samples";
import { assessTextQuality } from "@/shared/utils/text-quality";

describe("sample documents", () => {
  it("fill every date placeholder relative to today", () => {
    const text = buildSample("summons", new Date(2026, 10, 26));
    expect(text).not.toMatch(/\{\{/);
    expect(text).toContain("on 14/12/2026 at 11:00 a.m.");
  });

  it("all pass the readability check", () => {
    for (const key of SAMPLE_KEYS) {
      expect(assessTextQuality(buildSample(key)).blocking).toBe(false);
    }
  });
});
