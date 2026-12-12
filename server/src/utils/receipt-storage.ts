
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import type { ValidatedReceipt } from "./receipt-validation.js";

const STORAGE_ROOT = path.resolve(
  process.env.RECEIPT_STORAGE_DIR ||
    path.join(process.cwd(), "private-uploads")
);

const RECEIPT_DIRECTORY = path.join(STORAGE_ROOT, "receipts");

export interface StoredReceipt {
  fileName: string;
  storagePath: string;
  mimeType: string;
  fileSize: number;
}

export async function storeReceipt(
  buffer: Buffer,
  validatedReceipt: ValidatedReceipt
): Promise<StoredReceipt> {
  if (!buffer || buffer.length === 0) {
    throw new Error("Cannot store an empty receipt.");
  }

  await mkdir(RECEIPT_DIRECTORY, {
    recursive: true,
    mode: 0o700,
  });

  const fileName = `${randomUUID()}.${validatedReceipt.extension}`;
  const absolutePath = path.join(RECEIPT_DIRECTORY, fileName);

  await writeFile(absolutePath, buffer, {
    flag: "wx",
    mode: 0o600,
  });

  return {
    fileName,
    storagePath: `receipts/${fileName}`,
    mimeType: validatedReceipt.mimeType,
    fileSize: buffer.length,
  };
}

export async function deleteStoredReceipt(
  storagePath: string
): Promise<void> {
  const normalizedPath = path.posix.normalize(storagePath);

  if (
    normalizedPath !== storagePath ||
    normalizedPath.startsWith("..") ||
    path.posix.isAbsolute(normalizedPath) ||
    !normalizedPath.startsWith("receipts/")
  ) {
    throw new Error("Invalid receipt storage path.");
  }

  const fileName = normalizedPath.slice("receipts/".length);

  if (!fileName || fileName.includes("/")) {
    throw new Error("Invalid receipt filename.");
  }

  const absolutePath = path.join(RECEIPT_DIRECTORY, fileName);

  try {
    await unlink(absolutePath);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return;
    }

    throw error;
  }
}
