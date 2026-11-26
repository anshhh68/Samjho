import { describe, expect, it } from "vitest";
import { joinPages, splitPages } from "@/shared/utils/pages";
import { assessTextQuality } from "@/shared/utils/text-quality";

const GOOD =
  "This Leave and Licence Agreement is made at Pune between the Licensor and the Licensee. " +
  "The monthly licence fee is Rs. 18,500 payable on or before the 5th of every month.";

const NOISE = "rn~ |{l| ;/i ¦¦m ]]t ¬o~ |_|w {{¤e}} ^n ¦a; ;;b ~c| ]d[ `e´ ¨f~ gh|i ".repeat(3);

describe("assessTextQuality", () => {
  it("accepts a normal paragraph", () => {
    expect(assessTextQuality(GOOD, 91)).toEqual({ issue: null, blocking: false, pages: [] });
  });

  it("accepts Hindi text with matras and the danda", () => {
    const hindi =
      "आपको सूचित किया जाता है कि आपके ऋण खाते में बकाया राशि का भुगतान साठ दिनों के भीतर करें। अन्यथा बैंक कार्रवाई करेगा।";
    expect(assessTextQuality(hindi).blocking).toBe(false);
  });

  it("blocks empty and very short text", () => {
    expect(assessTextQuality("  \n ")).toMatchObject({ issue: "empty", blocking: true });
    expect(assessTextQuality("NOTICE 12/03")).toMatchObject({ issue: "tooShort", blocking: true });
  });

  it("blocks OCR noise", () => {
    expect(assessTextQuality(NOISE)).toMatchObject({ issue: "garbled", blocking: true });
  });

  it("warns, without blocking, when the reader was unsure", () => {
    expect(assessTextQuality(GOOD, 40)).toMatchObject({ issue: "lowConfidence", blocking: false });
  });

  it("names a blank or jumbled page hidden between good pages", () => {
    const text = joinPages([
      { number: 1, text: GOOD },
      { number: 2, text: "" },
      { number: 3, text: GOOD },
      { number: 4, text: NOISE },
    ]);
    expect(assessTextQuality(text)).toEqual({
      issue: "pageUnreadable",
      blocking: true,
      pages: [2, 4],
    });
  });

  it("lets a short signature-only last page through", () => {
    const text = joinPages([
      { number: 1, text: GOOD },
      { number: 2, text: "Authorised Officer, Example Bank Ltd." },
    ]);
    expect(assessTextQuality(text).blocking).toBe(false);
  });

  it("accepts a missing page once the person types its words in", () => {
    const text = joinPages([
      { number: 1, text: GOOD },
      { number: 2, text: "" },
    ]).replace("[Page 2]\n", `[Page 2]\n${GOOD}`);
    expect(assessTextQuality(text).blocking).toBe(false);
  });
});

describe("splitPages", () => {
  it("round-trips joinPages and keeps text typed above the first marker", () => {
    const pages = [
      { number: 1, text: "first" },
      { number: 2, text: "second" },
    ];
    expect(splitPages(joinPages(pages))).toEqual(pages);
    expect(splitPages(`note\n${joinPages(pages)}`)[0]?.text).toBe("note\nfirst");
  });

  it("treats text without markers as one page", () => {
    expect(splitPages("just one page")).toEqual([{ number: 1, text: "just one page" }]);
  });
});
