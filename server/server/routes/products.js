import { Router } from "express";
import { db } from '../db.js';
import { Saree } from '../models/Saree.js';
import { Product } from '../models/Product.js';
import { isMongoConnected } from '../config/db.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
const router = Router();
router.get("/", async (req, res) => {
  const {
    category,
    search,
    fabric,
    occasion,
    minPrice,
    maxPrice,
    sortBy,
    inStockOnly,
    weavingTechnique,
    technique,
    artisan,
    color
  } = req.query;
  let list = [...db.products];
  if (isMongoConnected()) {
    try {
      const mongoProducts = await Product.find().lean();
      if (mongoProducts && mongoProducts.length > 0) {
        list = mongoProducts.map((p) => ({
          ...p,
          id: p.id || p._id?.toString(),
          specifications: p.specifications instanceof Map ? Object.fromEntries(p.specifications) : p.specifications || {}
        }));
      }
    } catch (err) {
      console.warn("MongoDB products query fallback notice:", err);
    }
  }
  if (category && category !== "all") {
    list = list.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase().trim();
    list = list.filter(
      (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.fabric.toLowerCase().includes(q) || p.color.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.weavingTechnique?.toLowerCase().includes(q) || p.specifications?.Weave?.toLowerCase().includes(q) || p.artisan?.toLowerCase().includes(q) || p.specifications?.Origin?.toLowerCase().includes(q)
    );
  }
  const targetTechnique = weavingTechnique || technique;
  if (targetTechnique && targetTechnique !== "all") {
    const tq = targetTechnique.toLowerCase().trim();
    list = list.filter(
      (p) => p.weavingTechnique?.toLowerCase().includes(tq) || p.specifications?.Weave?.toLowerCase().includes(tq) || p.description?.toLowerCase().includes(tq)
    );
  }
  if (artisan && artisan !== "all") {
    const art = artisan.toLowerCase().trim();
    list = list.filter(
      (p) => p.artisan?.toLowerCase().includes(art) || p.specifications?.Artisan?.toLowerCase().includes(art) || p.specifications?.Origin?.toLowerCase().includes(art) || p.description?.toLowerCase().includes(art)
    );
  }
  if (fabric && fabric !== "all") {
    const matLower = fabric.toLowerCase().trim();
    list = list.filter((p) => {
      const hay = `${p.fabric || ""} ${p.name || ""} ${p.weavingTechnique || ""} ${p.specifications?.Weave || ""}`.toLowerCase();
      if (hay.includes(matLower)) return true;
      if (matLower === "tussar") return /tussar|tassar|kosa|ghicha|wild silk/i.test(hay);
      if (matLower === "silk") return /silk|katan|mulberry|tussar|kosa|banarasi|kanjivaram|paithani/i.test(hay);
      if (matLower === "cotton") return /cotton|jamdani|linen|muslin/i.test(hay);
      if (matLower === "georgette") return /georgette|khaddi/i.test(hay);
      if (matLower === "chiffon") return /chiffon/i.test(hay);
      if (matLower === "chanderi") return /chanderi/i.test(hay);
      if (matLower === "organza") return /organza|tissue/i.test(hay);
      return false;
    });
  }
  if (color && color !== "all") {
    const colorKey = color.toLowerCase().trim();
    list = list.filter((p) => {
      const hay = `${p.color || ""} ${p.name || ""}`.toLowerCase();
      if (hay.includes(colorKey)) return true;
      if (colorKey === "red") return /red|maroon|crimson|scarlet|ruby/i.test(hay);
      if (colorKey === "pink") return /pink|rose|blush|rani|magenta/i.test(hay);
      if (colorKey === "blue") return /blue|navy|royal|indigo/i.test(hay);
      if (colorKey === "green") return /green|emerald|olive|mint/i.test(hay);
      if (colorKey === "yellow") return /yellow|mustard|amber/i.test(hay);
      if (colorKey === "white") return /white|ivory|cream|off-white/i.test(hay);
      if (colorKey === "gold") return /gold|zari|metallic/i.test(hay);
      if (colorKey === "purple") return /purple|plum|violet|jamuni|lavender/i.test(hay);
      return false;
    });
  }
  if (occasion && occasion !== "all") {
    list = list.filter((p) => p.occasion.toLowerCase() === occasion.toLowerCase());
  }
  if (minPrice !== void 0) {
    list = list.filter((p) => p.price >= Number(minPrice));
  }
  if (maxPrice !== void 0) {
    list = list.filter((p) => p.price <= Number(maxPrice));
  }
  if (inStockOnly === "true") {
    list = list.filter((p) => p.stock > 0);
  }
  if (sortBy) {
    switch (sortBy) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case "popular":
      default:
        list.sort((a, b) => (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0));
        break;
    }
  }
  res.json(list);
});
router.get("/:slug", async (req, res) => {
  const { slug } = req.params;
  if (isMongoConnected()) {
    try {
      const isMongoId = slug.match(/^[0-9a-fA-F]{24}$/);
      const query = isMongoId ? { $or: [{ _id: slug }, { slug }, { id: slug }, { sku: slug }] } : { $or: [{ slug }, { id: slug }, { sku: slug }] };
      const [mongoProduct, mongoSaree] = await Promise.all([
        Product.findOne(query).lean(),
        Saree.findOne(query).lean()
      ]);
      const found = mongoProduct || mongoSaree;
      if (found) {
        const prod = {
          ...found,
          id: found.id || found._id?.toString()
        };
        if (!Array.isArray(prod.images) || prod.images.length === 0) {
          prod.images = [prod.image || "/images/hero_banarasi_bridal_1791698980254.jpg"];
        }
        return res.json(prod);
      }
    } catch (e) {
      console.warn("MongoDB single product lookup notice:", e);
    }
  }
  const product = db.products.find((p) => p.slug === slug || p.id === slug || p.sku === slug);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }
  if (!Array.isArray(product.images) || product.images.length === 0) {
    product.images = ["/images/hero_banarasi_bridal_1791698980254.jpg"];
  }
  res.json(product);
});
router.post("/", requireAdmin, async (req, res) => {
  const data = req.body;
  if (!data.name || !data.price) {
    return res.status(400).json({ error: "Name and price are required" });
  }
  const priceNum = Number(data.price);
  const originalPriceNum = Number(data.originalPrice) || Math.round(priceNum * 1.25);
  const computedDiscount = originalPriceNum > priceNum ? Math.round((originalPriceNum - priceNum) / originalPriceNum * 100) : 0;
  const cleanSpecs = {};
  if (data.specifications && typeof data.specifications === "object") {
    for (const [k, v] of Object.entries(data.specifications)) {
      const key = String(k).trim();
      const val = String(v ?? "").trim();
      if (key && val) cleanSpecs[key] = val;
    }
  }
  const newProduct = {
    id: `prod-${Date.now()}`,
    name: data.name,
    slug: data.slug || data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    price: priceNum,
    originalPrice: originalPriceNum,
    discountPercent: computedDiscount,
    description: data.description || "Authentic handloom saree crafted by master weavers.",
    category: data.category || "banarasi-silk",
    fabric: data.fabric || data.fabricType || "Banarasi Silk",
    color: data.color || "Royal Crimson",
    occasion: data.occasion || "Festive",
    stock: Number(data.stock) >= 0 ? Number(data.stock) : 10,
    sku: data.sku || `SS-WEAVE-${Math.floor(100 + Math.random() * 900)}`,
    images: data.images && data.images.length > 0 ? data.images : [db.products[0]?.images[0] || ""],
    rating: 5,
    reviewsCount: 1,
    isFeatured: Boolean(data.isFeatured),
    isBestSeller: Boolean(data.isBestSeller),
    isNewArrival: true,
    blousePieceIncluded: data.blousePieceIncluded ?? true,
    sareeLength: data.sareeLength || "5.5 meters saree + 0.8 meter blouse",
    careInstructions: data.careInstructions || "Dry clean only. Store in muslin.",
    weavingTechnique: data.weavingTechnique || cleanSpecs.Weave || "Handloom Pitloom",
    artisan: data.artisan || cleanSpecs.Origin || "Maheshram Dewangan Heritage Looms",
    specifications: Object.keys(cleanSpecs).length > 0 ? cleanSpecs : {
      Weave: data.weavingTechnique || "Handloom",
      Origin: data.artisan || "Champa / Varanasi"
    },
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.products.unshift(newProduct);
  db.save();
  if (isMongoConnected()) {
    try {
      const sareeDoc = {
        name: newProduct.name,
        slug: newProduct.slug,
        description: newProduct.description,
        price: newProduct.price,
        originalPrice: newProduct.originalPrice,
        discountPercent: newProduct.discountPercent,
        fabricType: newProduct.fabric,
        artisan: newProduct.artisan || "Heritage Handloom Guild",
        inventoryStatus: newProduct.stock === 0 ? "OUT_OF_STOCK" : newProduct.stock <= 5 ? "LOW_STOCK" : "IN_STOCK",
        category: newProduct.category,
        color: newProduct.color,
        stock: newProduct.stock,
        sku: newProduct.sku,
        images: newProduct.images,
        silkMarkCertified: true,
        zariType: newProduct.specifications?.Zari || "Tested Pure Gold & Silver Zari",
        blousePieceIncluded: newProduct.blousePieceIncluded,
        sareeLength: newProduct.sareeLength,
        careInstructions: newProduct.careInstructions,
        specifications: newProduct.specifications
      };
      await Promise.all([
        Saree.findOneAndUpdate({ sku: newProduct.sku }, sareeDoc, { upsert: true }),
        Product.findOneAndUpdate({ sku: newProduct.sku }, newProduct, { upsert: true })
      ]);
      console.log(`\u2705 [MongoDB Atlas] Saree saved to [sarees] collection: ${newProduct.name}`);
    } catch (mongoErr) {
      console.error("MongoDB Saree save notice:", mongoErr);
    }
  }
  res.status(201).json(newProduct);
});
router.put("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }
  const existing = db.products[index];
  const body = req.body || {};
  const nextPrice = body.price !== void 0 ? Number(body.price) : existing.price;
  const nextOriginalPrice = body.originalPrice !== void 0 ? Number(body.originalPrice) : existing.originalPrice;
  const nextDiscount = nextOriginalPrice > nextPrice ? Math.round((nextOriginalPrice - nextPrice) / nextOriginalPrice * 100) : 0;
  let nextSpecs = existing.specifications || {};
  if (body.specifications && typeof body.specifications === "object") {
    const sanitized = {};
    for (const [k, v] of Object.entries(body.specifications)) {
      const key = String(k).trim();
      const val = String(v ?? "").trim();
      if (key && val) sanitized[key] = val;
    }
    nextSpecs = sanitized;
  }
  const updated = {
    ...existing,
    ...body,
    id,
    // protect id
    price: nextPrice,
    originalPrice: nextOriginalPrice,
    discountPercent: nextDiscount,
    stock: body.stock !== void 0 ? Number(body.stock) : existing.stock,
    specifications: nextSpecs
  };
  db.products[index] = updated;
  db.save();
  if (isMongoConnected()) {
    try {
      const sareeDoc = {
        name: updated.name,
        slug: updated.slug,
        description: updated.description,
        price: updated.price,
        originalPrice: updated.originalPrice,
        discountPercent: updated.discountPercent || 0,
        fabricType: updated.fabric || updated.fabricType || "Banarasi Silk",
        artisan: updated.artisan || "Heritage Handloom Guild",
        inventoryStatus: updated.stock === 0 ? "OUT_OF_STOCK" : updated.stock <= 5 ? "LOW_STOCK" : "IN_STOCK",
        category: updated.category,
        color: updated.color,
        stock: updated.stock,
        sku: updated.sku,
        images: updated.images,
        zariType: updated.specifications?.Zari || "Tested Pure Gold & Silver Zari",
        blousePieceIncluded: updated.blousePieceIncluded,
        sareeLength: updated.sareeLength,
        careInstructions: updated.careInstructions,
        specifications: updated.specifications
      };
      await Promise.all([
        Saree.findOneAndUpdate({ sku: updated.sku }, sareeDoc, { upsert: true }),
        Product.findOneAndUpdate({ sku: updated.sku }, updated, { upsert: true })
      ]);
    } catch (e) {
      console.warn("MongoDB update notice:", e);
    }
  }
  res.json(updated);
});
router.delete("/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const target = db.products.find((p) => p.id === id);
  const initialLen = db.products.length;
  db.products = db.products.filter((p) => p.id !== id);
  if (db.products.length === initialLen) {
    return res.status(404).json({ error: "Product not found" });
  }
  db.save();
  if (target && isMongoConnected()) {
    try {
      await Promise.all([
        Saree.deleteOne({ sku: target.sku }),
        Product.deleteOne({ sku: target.sku })
      ]);
    } catch (e) {
      console.warn("MongoDB delete notice:", e);
    }
  }
  res.json({ success: true, message: "Product deleted from catalogue and MongoDB" });
});
export default router;
