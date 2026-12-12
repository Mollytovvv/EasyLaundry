
import { fileTypeFromBuffer } from "file-type";

const ALLOWED_RECEIPT_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

export interface ValidatedReceipt {
  mimeType: keyof typeof ALLOWED_RECEIPT_TYPES;
  extension: string;
}

export async function validateReceiptImage(
  buffer: Buffer
): Promise<ValidatedReceipt> {
  if (!buffer || buffer.length === 0) {
    throw new Error("The uploaded receipt is empty.");
  }

  const detectedType = await fileTypeFromBuffer(buffer);

  if (
    !detectedType ||
    !(detectedType.mime in ALLOWED_RECEIPT_TYPES)
  ) {
    throw new Error(
      "Invalid receipt image. Upload a genuine JPG, PNG, or WebP file."
    );
  }

  const mimeType =
    detectedType.mime as keyof typeof ALLOWED_RECEIPT_TYPES;

  return {
    mimeType,
    extension: ALLOWED_RECEIPT_TYPES[mimeType],
  };
}
