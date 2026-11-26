const RECENT_VIEWS_KEY = "md_sarees_recent_views_v1";
const MAX_HISTORY = 20;
export const MAX_SESSION_RECENTLY_VIEWED = 5;
function dispatchViewEvents(updated) {
  window.dispatchEvent(new CustomEvent("md-recent-views-updated", { detail: updated }));
  window.dispatchEvent(new CustomEvent("saree_session_recently_viewed_changed", { detail: updated }));
}
export function recordProductView(product) {
  if (!product || !product.id) return;
  try {
    const existing = getRecentlyViewedProducts();
    const summary = {
      id: product.id,
      slug: product.slug || product.id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      images: product.images || [],
      fabric: product.fabric || "",
      category: product.category || "",
      occasion: product.occasion || "",
      color: product.color || "",
      weavingTechnique: product.weavingTechnique || "",
      rating: product.rating || 5,
      discountPercent: product.discountPercent,
      viewedAt: Date.now()
    };
    const filtered = existing.filter((p) => p.id !== product.id);
    const updated = [summary, ...filtered].slice(0, MAX_HISTORY);
    localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(updated));
    dispatchViewEvents(updated);
  } catch {
  }
}
export function getRecentlyViewedProducts() {
  try {
    const raw = localStorage.getItem(RECENT_VIEWS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
export function getSessionRecentlyViewed() {
  return getRecentlyViewedProducts().slice(0, MAX_SESSION_RECENTLY_VIEWED).map((item) => ({
    ...item,
    originalPrice: item.originalPrice ?? item.price,
    discountPercent: item.discountPercent ?? 0,
    description: "",
    stock: 5,
    sku: `SKU-${item.id.slice(0, 6).toUpperCase()}`,
    reviewsCount: 12,
    isFeatured: false,
    isBestSeller: false,
    isNewArrival: false,
    blousePieceIncluded: true,
    sareeLength: "5.5m Saree + 0.8m Blouse Piece",
    careInstructions: "Dry Clean Only",
    artisan: "",
    specifications: {},
    createdAt: new Date(item.viewedAt || Date.now()).toISOString()
  }));
}
export function removeSessionRecentlyViewedItem(productId) {
  try {
    const updated = getRecentlyViewedProducts().filter((p) => p.id !== productId);
    localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(updated));
    dispatchViewEvents(updated);
  } catch {
  }
}
export function clearRecentlyViewedProducts() {
  try {
    localStorage.removeItem(RECENT_VIEWS_KEY);
    dispatchViewEvents([]);
  } catch {
  }
}
export const clearSessionRecentlyViewed = clearRecentlyViewedProducts;
export function getUserInterestProfile() {
  const recent = getRecentlyViewedProducts();
  if (recent.length === 0) {
    return { topFabrics: [], topCategories: [], topOccasions: [], topColors: [], viewedCount: 0 };
  }
  const fabricWeight = {};
  const categoryWeight = {};
  const occasionWeight = {};
  const colorWeight = {};
  recent.forEach((item, index) => {
    const w = 1 / (1 + index * 0.35);
    if (item.fabric) fabricWeight[item.fabric] = (fabricWeight[item.fabric] || 0) + w;
    if (item.category) categoryWeight[item.category] = (categoryWeight[item.category] || 0) + w;
    if (item.occasion) occasionWeight[item.occasion] = (occasionWeight[item.occasion] || 0) + w;
    if (item.color) colorWeight[item.color] = (colorWeight[item.color] || 0) + w;
  });
  const sortKeys = (map) => Object.entries(map).sort((a, b) => b[1] - a[1]).map(([k]) => k);
  return {
    topFabrics: sortKeys(fabricWeight),
    topCategories: sortKeys(categoryWeight),
    topOccasions: sortKeys(occasionWeight),
    topColors: sortKeys(colorWeight),
    viewedCount: recent.length
  };
}
export function computeRecommendedProducts(allProducts, limit = 8, excludeIds = []) {
  if (!allProducts || allProducts.length === 0) return [];
  const recent = getRecentlyViewedProducts();
  const excludedSet = new Set(excludeIds);
  if (recent.length === 0) {
    return [...allProducts].filter((p) => !excludedSet.has(p.id)).sort((a, b) => {
      const scoreA = (a.isBestSeller ? 3 : 0) + (a.isFeatured || a.isNewArrival ? 2 : 0) + (a.rating || 0);
      const scoreB = (b.isBestSeller ? 3 : 0) + (b.isFeatured || b.isNewArrival ? 2 : 0) + (b.rating || 0);
      return scoreB - scoreA;
    }).slice(0, limit);
  }
  const fabricWeight = {};
  const categoryWeight = {};
  const occasionWeight = {};
  const colorWeight = {};
  const techniqueWeight = {};
  const viewedIds = /* @__PURE__ */ new Set();
  let weightedPriceSum = 0;
  let totalPriceWeight = 0;
  recent.forEach((item, index) => {
    viewedIds.add(item.id);
    const weight = 1 / (1 + index * 0.35);
    if (item.fabric) {
      const key = item.fabric.toLowerCase();
      fabricWeight[key] = (fabricWeight[key] || 0) + weight * 4.5;
    }
    if (item.category) {
      const key = item.category.toLowerCase();
      categoryWeight[key] = (categoryWeight[key] || 0) + weight * 4;
    }
    if (item.occasion) {
      const key = item.occasion.toLowerCase();
      occasionWeight[key] = (occasionWeight[key] || 0) + weight * 3;
    }
    if (item.color) {
      const key = item.color.toLowerCase();
      colorWeight[key] = (colorWeight[key] || 0) + weight * 2.2;
    }
    if (item.weavingTechnique) {
      const key = item.weavingTechnique.toLowerCase();
      techniqueWeight[key] = (techniqueWeight[key] || 0) + weight * 2.5;
    }
    if (item.price > 0) {
      weightedPriceSum += item.price * weight;
      totalPriceWeight += weight;
    }
  });
  const avgTargetPrice = totalPriceWeight > 0 ? weightedPriceSum / totalPriceWeight : 0;
  const scored = allProducts.filter((p) => !excludedSet.has(p.id)).map((p) => {
    let score = 0;
    const fab = (p.fabric || "").toLowerCase();
    const cat = (p.category || "").toLowerCase();
    const occ = (p.occasion || "").toLowerCase();
    const col = (p.color || "").toLowerCase();
    const tech = (p.weavingTechnique || "").toLowerCase();
    if (fabricWeight[fab]) {
      score += fabricWeight[fab];
    } else {
      for (const [k, w] of Object.entries(fabricWeight)) {
        if (k && (fab.includes(k.split(" ")[0]) || k.includes(fab.split(" ")[0]))) {
          score += w * 0.65;
        }
      }
    }
    if (categoryWeight[cat]) score += categoryWeight[cat];
    if (occasionWeight[occ]) score += occasionWeight[occ];
    if (colorWeight[col]) score += colorWeight[col];
    if (tech && techniqueWeight[tech]) score += techniqueWeight[tech];
    if (avgTargetPrice > 0 && p.price > 0) {
      const ratio = Math.abs(p.price - avgTargetPrice) / avgTargetPrice;
      if (ratio <= 0.35) score += 2.2;
      else if (ratio <= 0.6) score += 1;
    }
    if (!viewedIds.has(p.id)) {
      score += 3;
    } else {
      score -= 4;
    }
    score += (p.rating || 4.5) * 0.2 + (p.isBestSeller ? 0.5 : 0);
    return { product: p, score };
  }).sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((item) => item.product);
}
