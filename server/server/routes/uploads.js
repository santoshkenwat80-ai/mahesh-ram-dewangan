import { Router } from "express";
import fs from "fs";
import path from "path";
import { requireAdmin } from '../middleware/requireAdmin.js';
const router = Router();
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads", "sarees");
const ensureUploadsDir = () => {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
};
const BUILTIN_GALLERY = [
  {
    filename: "hero_saree_royal_palace_1792385155671.jpg",
    url: "/images/hero_saree_royal_palace_1792385155671.jpg",
    label: "Royal Palace Banarasi",
    isBuiltIn: true
  },
  {
    filename: "hero_banarasi_bridal_1791698980254.jpg",
    url: "/images/hero_banarasi_bridal_1791698980254.jpg",
    label: "Bridal Crimson Silk",
    isBuiltIn: true
  },
  {
    filename: "saree_kanjivaram_gold_1791698990300.jpg",
    url: "/images/saree_kanjivaram_gold_1791698990300.jpg",
    label: "Emerald Kanjivaram Gold",
    isBuiltIn: true
  },
  {
    filename: "saree_banarasi_blue_1791699014715.jpg",
    url: "/images/saree_banarasi_blue_1791699014715.jpg",
    label: "Royal Midnight Blue",
    isBuiltIn: true
  },
  {
    filename: "saree_chanderi_pastel_1791699001746.jpg",
    url: "/images/saree_chanderi_pastel_1791699001746.jpg",
    label: "Chanderi Pastel Tissue",
    isBuiltIn: true
  }
];
router.get("/saree-images", requireAdmin, (_req, res) => {
  try {
    ensureUploadsDir();
    const files = fs.readdirSync(UPLOADS_DIR);
    const customUploads = files.filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f)).map((filename) => {
      const fullPath = path.join(UPLOADS_DIR, filename);
      const stats = fs.statSync(fullPath);
      return {
        filename,
        url: `/uploads/sarees/${filename}`,
        label: filename.replace(/^saree-\d+-/, "").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
        sizeBytes: stats.size,
        uploadedAt: stats.mtime.toISOString(),
        isBuiltIn: false
      };
    }).sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    res.json([...customUploads, ...BUILTIN_GALLERY]);
  } catch (err) {
    console.error("Failed to list saree images:", err);
    res.status(500).json({ error: "Failed to load saree image gallery" });
  }
});
router.post("/saree-image", requireAdmin, (req, res) => {
  try {
    const { dataUrl, filename } = req.body;
    if (!dataUrl || typeof dataUrl !== "string") {
      return res.status(400).json({ error: "Image data is required" });
    }
    const match = dataUrl.match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/i);
    if (!match) {
      return res.status(400).json({ error: "Unsupported image format. Please upload JPEG, PNG, or WebP." });
    }
    const ext = match[1].toLowerCase() === "jpeg" ? "jpg" : match[1].toLowerCase();
    const buffer = Buffer.from(match[2], "base64");
    if (buffer.length > 8 * 1024 * 1024) {
      return res.status(400).json({ error: "Image exceeds maximum 8MB limit" });
    }
    ensureUploadsDir();
    const safeSlug = (filename || "saree").replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "saree";
    const storedName = `saree-${Date.now()}-${safeSlug}.${ext}`;
    const destPath = path.join(UPLOADS_DIR, storedName);
    fs.writeFileSync(destPath, buffer);
    res.status(201).json({
      filename: storedName,
      url: `/uploads/sarees/${storedName}`,
      label: safeSlug.replace(/-/g, " "),
      sizeBytes: buffer.length,
      uploadedAt: (/* @__PURE__ */ new Date()).toISOString(),
      isBuiltIn: false
    });
  } catch (err) {
    console.error("Failed saving saree image upload:", err);
    res.status(500).json({ error: "Failed to save uploaded saree image" });
  }
});
router.delete("/saree-images/:filename", requireAdmin, (req, res) => {
  try {
    const safeName = path.basename(req.params.filename);
    const targetPath = path.join(UPLOADS_DIR, safeName);
    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: "Uploaded image not found" });
    }
    fs.unlinkSync(targetPath);
    res.json({ success: true, filename: safeName });
  } catch (err) {
    console.error("Failed deleting uploaded saree image:", err);
    res.status(500).json({ error: "Failed to delete uploaded image" });
  }
});
export default router;
