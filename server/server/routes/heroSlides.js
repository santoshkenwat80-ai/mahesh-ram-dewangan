import { Router } from "express";
import { db } from '../db.js';
import { HeroSlide } from '../models/HeroSlide.js';
import { isMongoConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
const router = Router();
async function syncSlidesToMongo(slides) {
  if (!isMongoConnected()) return;
  try {
    await HeroSlide.deleteMany({});
    if (slides.length > 0) {
      await HeroSlide.insertMany(slides);
    }
  } catch (err) {
    console.warn("HeroSlide MongoDB sync notice:", err);
  }
}
async function getSlides() {
  if (isMongoConnected()) {
    try {
      const mongoSlides = await HeroSlide.find().sort({ order: 1 }).lean();
      if (mongoSlides.length > 0) {
        return mongoSlides.map((s) => ({
          id: s.id,
          image: s.image,
          headline: s.headline,
          subheadline: s.subheadline || "",
          ctaText: s.ctaText || "Explore Collection",
          ctaLink: s.ctaLink || "/products",
          isActive: s.isActive !== false,
          order: Number(s.order || 0)
        }));
      }
      if (db.heroSlides.length > 0) {
        await HeroSlide.insertMany(db.heroSlides);
      }
    } catch (err) {
      console.warn("HeroSlide MongoDB read fallback notice:", err);
    }
  }
  return [...db.heroSlides].sort((a, b) => a.order - b.order);
}
router.get("/", async (_req, res) => {
  const sorted = await getSlides();
  const active = sorted.filter((s) => s.isActive);
  res.json(active.length > 0 ? active : sorted);
});
router.get("/admin", requireAdmin, async (_req, res) => {
  const sorted = await getSlides();
  res.json(sorted);
});
router.post("/", requireAdmin, async (req, res) => {
  const { image, headline, subheadline, ctaText, ctaLink, isActive } = req.body;
  if (!headline || !image) {
    return res.status(400).json({ error: "Slide headline and image are required" });
  }
  const newSlide = {
    id: `slide-${Date.now()}`,
    image,
    headline: String(headline).trim(),
    subheadline: String(subheadline || "").trim(),
    ctaText: String(ctaText || "Explore Collection").trim(),
    ctaLink: String(ctaLink || "/products").trim(),
    isActive: isActive !== false,
    order: 0
  };
  db.heroSlides = [newSlide, ...db.heroSlides].map((s, idx) => ({ ...s, order: idx }));
  db.save();
  await syncSlidesToMongo(db.heroSlides);
  res.status(201).json(newSlide);
});
router.put("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const idx = db.heroSlides.findIndex((s) => s.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Slide not found" });
  }
  db.heroSlides[idx] = {
    ...db.heroSlides[idx],
    ...req.body,
    id: db.heroSlides[idx].id
  };
  db.save();
  await syncSlidesToMongo(db.heroSlides);
  res.json([...db.heroSlides].sort((a, b) => a.order - b.order));
});
router.patch("/:id/move", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { direction } = req.body;
  const slides = [...db.heroSlides].sort((a, b) => a.order - b.order);
  const index = slides.findIndex((s) => s.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Slide not found" });
  }
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex >= 0 && targetIndex < slides.length) {
    const [moved] = slides.splice(index, 1);
    slides.splice(targetIndex, 0, moved);
    db.heroSlides = slides.map((s, idx) => ({ ...s, order: idx }));
    db.save();
    await syncSlidesToMongo(db.heroSlides);
  }
  res.json(db.heroSlides);
});
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const filtered = db.heroSlides.filter((s) => s.id !== id);
  if (filtered.length === 0) {
    db.seedHeroSlides();
  } else {
    db.heroSlides = filtered.map((s, idx) => ({ ...s, order: idx }));
  }
  db.save();
  await syncSlidesToMongo(db.heroSlides);
  res.json(db.heroSlides);
});
router.post("/reset", requireAdmin, async (_req, res) => {
  db.seedHeroSlides();
  db.save();
  await syncSlidesToMongo(db.heroSlides);
  res.json(db.heroSlides);
});
export default router;
