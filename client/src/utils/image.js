import heroBridalImg from "../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import kanjivaramImg from "../assets/images/saree_kanjivaram_gold_1791698990300.jpg";
import chanderiImg from "../assets/images/saree_chanderi_pastel_1791699001746.jpg";
import banarasiBlueImg from "../assets/images/saree_banarasi_blue_1791699014715.jpg";
import heroPalaceImg from "../assets/images/hero_saree_royal_palace_1792385155671.jpg";
export const STATIC_IMAGES = {
  heroBridal: heroBridalImg,
  kanjivaram: kanjivaramImg,
  chanderi: chanderiImg,
  banarasiBlue: banarasiBlueImg,
  heroPalace: heroPalaceImg
};
export const resolveProductImage = (src) => {
  if (!src || typeof src !== "string") {
    return heroBridalImg;
  }
  const clean = src.trim();
  if (clean.startsWith("data:") || clean.startsWith("blob:")) {
    return clean;
  }
  if (clean.includes("hero_banarasi_bridal")) {
    return heroBridalImg;
  }
  if (clean.includes("saree_kanjivaram_gold")) {
    return kanjivaramImg;
  }
  if (clean.includes("saree_chanderi_pastel")) {
    return chanderiImg;
  }
  if (clean.includes("saree_banarasi_blue")) {
    return banarasiBlueImg;
  }
  if (clean.includes("hero_saree_royal_palace")) {
    return heroPalaceImg;
  }
  if (clean.startsWith("/src/assets/images/")) {
    return clean.replace("/src/assets/images/", "/images/");
  }
  if (clean.startsWith("http://") || clean.startsWith("https://")) {
    return clean;
  }
  return clean;
};
export const handleImageError = (e, fallback = heroBridalImg) => {
  const target = e.currentTarget;
  if (target.src !== fallback) {
    target.src = fallback;
  }
};
