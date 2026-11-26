/** Limits shared by the browser (before upload) and the server (on arrival). */
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_PAGES = 10;

export type FileKind = "image" | "pdf";
export type UploadProblem = "tooBig" | "wrongType";

const IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i;

/** Some Android pickers send an empty MIME type, so fall back to the file name. */
export function fileKind(file: { type: string; name: string }): FileKind | null {
  if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) return "pdf";
  if (file.type.startsWith("image/") || IMAGE_EXTENSIONS.test(file.name)) return "image";
  return null;
}

export function checkFile(file: {
  type: string;
  name: string;
  size: number;
}): UploadProblem | null {
  if (!fileKind(file)) return "wrongType";
  if (file.size > MAX_FILE_BYTES) return "tooBig";
  return null;
}
