import { Express, Request, Response } from "express";
import { storagePut } from "../storage";
import multer from "multer";

interface MulterRequest extends Request {
  file?: any;
}

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req: any, file: any, cb: any) => {
    // Accept image files only
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

/**
 * Register upload endpoint with Express app
 */
export function registerUploadHandler(app: Express): void {
  app.post("/api/upload", upload.single("file"), async (req: MulterRequest, res: Response) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No file provided" });
        return;
      }

      // Generate unique filename
      const timestamp = Date.now();
      const filename = `${timestamp}-${req.file.originalname}`;
      const fileKey = `potholes/${filename}`;

      // Upload to storage
      const { url } = await storagePut(fileKey, req.file.buffer, req.file.mimetype);

      res.json({
        success: true,
        url,
        key: fileKey,
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({
        error: "Failed to upload file",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });
}
