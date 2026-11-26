import { Router } from "express";
import { db } from '../db.js';
import { Category } from '../models/Category.js';
import { isMongoConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
const router = Router();
router.get("/", async (_req, res) => {
  if (isMongoConnected()) {
    try {
      const mongoCategories = await Category.find().lean();
      if (mongoCategories && mongoCategories.length > 0) {
        return res.json(
          mongoCategories.map((c) => ({
            ...c,
            id: c.id || c._id?.toString()
          }))
        );
      }
    } catch (err) {
      console.warn("MongoDB categories fetch notice:", err);
    }
  }
  res.json(db.categories);
});
router.post("/", requireAdmin, async (req, res) => {
  const { name, description, image, tagline } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });
  const newCategory = {
    id: `cat-${Date.now()}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    description: description || "Handcrafted weaving guild.",
    image: image || db.categories[0]?.image || "",
    productCount: 0,
    tagline: tagline || "Artisanal Craft"
  };
  db.categories.push(newCategory);
  db.save();
  if (isMongoConnected()) {
    try {
      await Category.findOneAndUpdate({ slug: newCategory.slug }, newCategory, { upsert: true });
    } catch (err) {
      console.warn("MongoDB category create notice:", err);
    }
  }
  res.status(201).json(newCategory);
});
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const target = db.categories.find((c) => c.id === id);
  db.categories = db.categories.filter((c) => c.id !== id);
  db.save();
  if (isMongoConnected()) {
    try {
      const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
      const query = isObjectId ? { $or: [{ _id: id }, { slug: target?.slug || id }] } : { slug: target?.slug || id };
      await Category.deleteOne(query);
    } catch (err) {
      console.warn("MongoDB category delete notice:", err);
    }
  }
  res.json({ success: true, message: "Category removed" });
});
export default router;
