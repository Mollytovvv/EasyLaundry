
import multer from "multer";
import type { Request, Response, NextFunction } from "express";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 1,
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      callback(
        new Error(
          "Invalid receipt format. Only JPG, PNG, and WebP images are allowed."
        )
      );
      return;
    }

    callback(null, true);
  },
});

export function uploadReceipt(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  upload.single("receipt")(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        res.status(400).json({
          success: false,
          message: "Receipt file must not exceed 5 MB.",
        });
        return;
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        res.status(400).json({
          success: false,
          message: "Only one receipt image can be uploaded.",
        });
        return;
      }

      res.status(400).json({
        success: false,
        message: "Invalid receipt upload.",
      });
      return;
    }

    if (error) {
      res.status(400).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to process receipt upload.",
      });
      return;
    }

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select a receipt image.",
      });
      return;
    }

    next();
  });
}
