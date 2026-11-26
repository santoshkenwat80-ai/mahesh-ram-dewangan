import apiClient from "./api";
import heroPalaceImg from "../assets/images/hero_saree_royal_palace_1792385155671.jpg";
import kanjivaramImg from "../assets/images/saree_kanjivaram_gold_1791698990300.jpg";
import heroBridalImg from "../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import banarasiBlueImg from "../assets/images/saree_banarasi_blue_1791699014715.jpg";
import chanderiImg from "../assets/images/saree_chanderi_pastel_1791699001746.jpg";
const LOCAL_HERO_SLIDES_KEY = "saree_sansar_hero_slides_db";
export const HERO_SLIDES_UPDATED_EVENT = "hero-slides-updated";
export const DEFAULT_HERO_SLIDES = [
  {
    id: "banarasi-palace",
    image: heroPalaceImg,
    headline: "Handcrafted Sarees of Timeless Elegance, Woven by Master Artisans.",
    subheadline: "Centuries of Banarasi weaving heritage and the royal splendor of pure Katan silk in every thread.",
    ctaText: "Shop Latest Collection",
    ctaLink: "/products?sort=newest",
    isActive: true,
    order: 0
  },
  {
    id: "kanjivaram-temple",
    image: kanjivaramImg,
    headline: "Sacred Temple Silks & Heavy Brocades for Life\u2019s Grandest Moments.",
    subheadline: "Authentic Kanchipuram silk featuring intricate temple borders and pure tested gold zari.",
    ctaText: "Shop Kanjivaram Silk",
    ctaLink: "/products?category=kanjivaram-silk",
    isActive: true,
    order: 1
  },
  {
    id: "bridal-heritage",
    image: heroBridalImg,
    headline: "Draped in Royalty, Cherished for Generations to Come.",
    subheadline: "Imperial Bridal Trousseau, the most cherished and timeless attire for grand Indian celebrations.",
    ctaText: "Explore Bridal Collection",
    ctaLink: "/products?category=bridal-heritage",
    isActive: true,
    order: 2
  },
  {
    id: "banarasi-royal-blue",
    image: banarasiBlueImg,
    headline: "Regal Midnight Silks with Radiant Metallic Luster.",
    subheadline: "Pure natural mulberry filaments interwoven with authentic silver and electroplated gold bullion.",
    ctaText: "Shop Banarasi Silk",
    ctaLink: "/products?category=banarasi-silk",
    isActive: true,
    order: 3
  },
  {
    id: "chanderi-organza",
    image: chanderiImg,
    headline: "Featherlight Elegance Shimmering with Delicate Gold Ashrafi.",
    subheadline: "Breathable translucent silk cotton handwoven for daytime celebrations and summer soirees.",
    ctaText: "Explore Chanderi Weaves",
    ctaLink: "/products?category=chanderi-organza",
    isActive: true,
    order: 4
  }
];
let memorySlidesCache = null;
const assertAdminAuthorized = () => {
  try {
    const rawUser = localStorage.getItem("saree_sansar_user");
    if (!rawUser) {
      throw new Error("Unauthorized: Please login as Admin to edit hero slides.");
    }
    const parsed = JSON.parse(rawUser);
    if (parsed?.role !== "admin") {
      throw new Error("Access denied: Only Admin can edit or manage hero slides.");
    }
  } catch (err) {
    throw new Error(err?.message || "Only Admin is allowed to modify hero slides.");
  }
};
const emitSlidesUpdate = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(HERO_SLIDES_UPDATED_EVENT));
  }
};
const getStoredSlides = () => {
  if (memorySlidesCache && memorySlidesCache.length > 0) {
    return memorySlidesCache;
  }
  try {
    const raw = localStorage.getItem(LOCAL_HERO_SLIDES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        memorySlidesCache = parsed.sort((a, b) => a.order - b.order);
        return memorySlidesCache;
      }
    }
  } catch (err) {
    console.error("Failed reading hero slides from storage", err);
  }
  try {
    localStorage.setItem(LOCAL_HERO_SLIDES_KEY, JSON.stringify(DEFAULT_HERO_SLIDES));
  } catch {
  }
  memorySlidesCache = DEFAULT_HERO_SLIDES;
  return DEFAULT_HERO_SLIDES;
};
const saveStoredSlides = (slides) => {
  const normalized = slides.map((s, idx) => ({ ...s, order: idx }));
  memorySlidesCache = normalized;
  try {
    localStorage.setItem(LOCAL_HERO_SLIDES_KEY, JSON.stringify(normalized));
  } catch (err) {
    console.warn("Hero slides localStorage quota notice:", err);
  }
  emitSlidesUpdate();
  return normalized;
};
export const heroSlideService = {
  getSlides() {
    return getStoredSlides();
  },
  getActiveSlides() {
    const active = getStoredSlides().filter((s) => s.isActive);
    return active.length > 0 ? active : DEFAULT_HERO_SLIDES;
  },
  async fetchActiveSlides() {
    try {
      const res = await apiClient.get("/hero-slides");
      if (Array.isArray(res.data) && res.data.length > 0) {
        memorySlidesCache = res.data;
        try {
          localStorage.setItem(LOCAL_HERO_SLIDES_KEY, JSON.stringify(res.data));
        } catch {
        }
        return res.data;
      }
    } catch {
    }
    return this.getActiveSlides();
  },
  async fetchAdminSlides() {
    assertAdminAuthorized();
    try {
      const res = await apiClient.get("/hero-slides/admin");
      if (Array.isArray(res.data) && res.data.length > 0) {
        return saveStoredSlides(res.data);
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Admin access required.");
      }
    }
    return getStoredSlides();
  },
  async addSlide(slideData) {
    assertAdminAuthorized();
    try {
      const res = await apiClient.post("/hero-slides", slideData);
      const created = res.data;
      const slides = getStoredSlides().filter((s) => s.id !== created.id);
      saveStoredSlides([created, ...slides]);
      return created;
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can add hero slides.");
      }
      const slides = getStoredSlides();
      const newSlide = {
        ...slideData,
        id: `slide-${Date.now()}`,
        ctaText: slideData.ctaText?.trim() || "Explore Collection",
        ctaLink: slideData.ctaLink?.trim() || "/products",
        order: 0
      };
      saveStoredSlides([newSlide, ...slides]);
      return newSlide;
    }
  },
  async updateSlide(id, updates) {
    assertAdminAuthorized();
    try {
      const res = await apiClient.put(`/hero-slides/${id}`, updates);
      if (Array.isArray(res.data)) {
        return saveStoredSlides(res.data);
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can edit hero slides.");
      }
    }
    const slides = getStoredSlides();
    const updated = slides.map((s) => s.id === id ? { ...s, ...updates } : s);
    return saveStoredSlides(updated);
  },
  async deleteSlide(id) {
    assertAdminAuthorized();
    try {
      const res = await apiClient.delete(`/hero-slides/${id}`);
      if (Array.isArray(res.data)) {
        return saveStoredSlides(res.data);
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can delete hero slides.");
      }
    }
    const slides = getStoredSlides();
    const filtered = slides.filter((s) => s.id !== id);
    return saveStoredSlides(filtered.length > 0 ? filtered : DEFAULT_HERO_SLIDES);
  },
  async moveSlide(id, direction) {
    assertAdminAuthorized();
    try {
      const res = await apiClient.patch(`/hero-slides/${id}/move`, { direction });
      if (Array.isArray(res.data)) {
        return saveStoredSlides(res.data);
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can reorder hero slides.");
      }
    }
    const slides = [...getStoredSlides()];
    const index = slides.findIndex((s) => s.id === id);
    if (index === -1) return slides;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return slides;
    const [moved] = slides.splice(index, 1);
    slides.splice(targetIndex, 0, moved);
    return saveStoredSlides(slides);
  },
  async resetDefaults() {
    assertAdminAuthorized();
    try {
      const res = await apiClient.post("/hero-slides/reset");
      if (Array.isArray(res.data)) {
        return saveStoredSlides(res.data);
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can reset hero slides.");
      }
    }
    return saveStoredSlides(DEFAULT_HERO_SLIDES);
  }
};
