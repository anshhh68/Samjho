import { describe, expect, it } from "vitest";
import { MAX_FILE_BYTES, checkFile, fileKind } from "@/shared/utils/upload-rules";

describe("upload rules", () => {
  it("recognises images and PDFs, even without a MIME type", () => {
    expect(fileKind({ type: "image/jpeg", name: "a.jpg" })).toBe("image");
    expect(fileKind({ type: "", name: "IMG_2041.HEIC" })).toBe("image");
    expect(fileKind({ type: "", name: "notice.pdf" })).toBe("pdf");
    expect(fileKind({ type: "application/msword", name: "x.doc" })).toBeNull();
  });

  it("rejects files over 10 MB and unsupported types", () => {
    expect(checkFile({ type: "image/png", name: "a.png", size: MAX_FILE_BYTES + 1 })).toBe(
      "tooBig",
    );
    expect(checkFile({ type: "text/plain", name: "a.txt", size: 10 })).toBe("wrongType");
    expect(checkFile({ type: "application/pdf", name: "a.pdf", size: 1000 })).toBeNull();
  });
});
