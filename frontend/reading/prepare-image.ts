import { ReadingError } from "./types";

export type Rotation = 0 | 90 | 180 | 270;

const MAX_SIDE = 2000;
const JPEG_QUALITY = 0.85;

/**
 * Gets a photo ready for reading:
 * - applies the camera's orientation, then the person's own rotation
 * - shrinks it so the longest side is at most 2000px (faster upload on slow 4G)
 * - greyscale + contrast stretch, which helps with shadows and yellowed paper
 * - re-encodes as JPEG, which drops all EXIF data, including GPS location
 */
export async function prepareImage(source: Blob, rotation: Rotation): Promise<Blob> {
  const image = await decode(source);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const width = Math.round(image.width * scale);
  const height = Math.round(image.height * scale);
  const sideways = rotation === 90 || rotation === 270;

  const canvas = document.createElement("canvas");
  canvas.width = sideways ? height : width;
  canvas.height = sideways ? width : height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new ReadingError("readingFailed");

  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.drawImage(image.source, -width / 2, -height / 2, width, height);
  context.setTransform(1, 0, 0, 1, 0, 0);
  image.close();

  enhanceContrast(context, canvas.width, canvas.height);
  return canvasToJpeg(canvas);
}

interface Decoded {
  source: CanvasImageSource;
  width: number;
  height: number;
  close(): void;
}

/** createImageBitmap applies EXIF orientation; <img> is the fallback for older browsers. */
async function decode(blob: Blob): Promise<Decoded> {
  if ("createImageBitmap" in window) {
    try {
      const bitmap = await createImageBitmap(blob, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      // Fall through to <img>, which can decode a few more formats (e.g. HEIC on Safari).
    }
  }

  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => {} };
  } catch {
    throw new ReadingError("unreadableImage");
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Greyscale, then stretch the 1st–99th percentile of brightness to the full range. */
function enhanceContrast(context: CanvasRenderingContext2D, width: number, height: number) {
  const imageData = context.getImageData(0, 0, width, height);
  const pixels = imageData.data;
  const histogram = new Uint32Array(256);

  for (let i = 0; i < pixels.length; i += 4) {
    const luma = Math.round(
      0.299 * (pixels[i] ?? 0) + 0.587 * (pixels[i + 1] ?? 0) + 0.114 * (pixels[i + 2] ?? 0),
    );
    pixels[i] = luma;
    histogram[luma] = (histogram[luma] ?? 0) + 1;
  }

  const total = width * height;
  const low = percentile(histogram, total * 0.01);
  const high = percentile(histogram, total * 0.99);
  const range = Math.max(1, high - low);

  for (let i = 0; i < pixels.length; i += 4) {
    const value = Math.min(255, Math.max(0, (((pixels[i] ?? 0) - low) * 255) / range));
    pixels[i] = value;
    pixels[i + 1] = value;
    pixels[i + 2] = value;
  }
  context.putImageData(imageData, 0, 0);
}

function percentile(histogram: Uint32Array, target: number): number {
  let sum = 0;
  for (let value = 0; value < histogram.length; value++) {
    sum += histogram[value] ?? 0;
    if (sum >= target) return value;
  }
  return 255;
}

export function canvasToJpeg(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new ReadingError("readingFailed"))),
      "image/jpeg",
      JPEG_QUALITY,
    );
  });
}
