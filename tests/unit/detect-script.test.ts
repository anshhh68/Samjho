import { describe, expect, it } from "vitest";
import { detectScripts } from "@/shared/utils/detect-script";

describe("detectScripts", () => {
  it("finds English", () => {
    expect(detectScripts("This agreement is made at Pune")[0]?.script).toBe("latin");
  });

  it("finds Hindi with some English mixed in, Devanagari first", () => {
    const result = detectScripts("ऋण खाता संख्या के संबंध में सूचना, Loan A/c");
    expect(result.map((s) => s.script)).toEqual(["devanagari", "latin"]);
  });

  it("finds Gujarati and Tamil", () => {
    expect(detectScripts("ભાડા કરાર")[0]?.script).toBe("gujarati");
    expect(detectScripts("வாடகை ஒப்பந்தம்")[0]?.script).toBe("tamil");
  });

  it("can report even a few stray letters from another script", () => {
    const text = "आपने हमारी बैंक से गृह ઝળ के अंतर्गत ऋण लिया થા";
    expect(detectScripts(text).map((s) => s.script)).toEqual(["devanagari", "gujarati"]);
    expect(detectScripts(text + " ".repeat(5) + "अ".repeat(200)).map((s) => s.script)).toEqual([
      "devanagari",
    ]);
    expect(detectScripts(text + "अ".repeat(200), 0).map((s) => s.script)).toEqual([
      "devanagari",
      "gujarati",
    ]);
  });

  it("ignores digits and punctuation, and returns nothing for empty text", () => {
    expect(detectScripts("12/03/2026 - 18,500")).toEqual([]);
  });
});
