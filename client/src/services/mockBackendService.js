import apiClient from "./api";
import { INITIAL_PRODUCTS } from "./mockData";
import { STATIC_IMAGES } from "../utils/image";
const CURATED_MOCK_SAREES = INITIAL_PRODUCTS.map((item, idx) => {
  const fallbackCycle = [
    STATIC_IMAGES.heroBridal,
    STATIC_IMAGES.kanjivaram,
    STATIC_IMAGES.chanderi,
    STATIC_IMAGES.banarasiBlue,
    STATIC_IMAGES.heroPalace
  ];
  const primaryImage = item.images && item.images.length > 0 ? item.images[0] : fallbackCycle[idx % fallbackCycle.length];
  return {
    ...item,
    images: item.images && item.images.length > 0 ? item.images : [primaryImage]
  };
});
function filterAndLimitSarees(list, { category = "all", fabric = "all", limit }) {
  let results = [...list];
  if (category && category !== "all") {
    const normalized = category.toLowerCase();
    results = results.filter((saree) => {
      if (normalized === "kosa-tussar") {
        return saree.fabric.toLowerCase().includes("kosa") || saree.fabric.toLowerCase().includes("tussar") || saree.name.toLowerCase().includes("kosa");
      }
      return saree.category.toLowerCase() === normalized;
    });
  }
  if (fabric && fabric !== "all") {
    const normalizedFabric = fabric.toLowerCase();
    results = results.filter(
      (saree) => saree.fabric.toLowerCase().includes(normalizedFabric)
    );
  }
  if (typeof limit === "number" && limit > 0) {
    results = results.slice(0, limit);
  }
  return results;
}
export const mockBackendService = {
  async fetchSarees(options = {}) {
    const { delayMs = 0 } = options;
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    try {
      const response = await apiClient.get("/products");
      const liveList = Array.isArray(response.data) ? response.data : response.data?.products;
      if (Array.isArray(liveList) && liveList.length > 0) {
        return filterAndLimitSarees(liveList, options);
      }
    } catch {
    }
    return filterAndLimitSarees(CURATED_MOCK_SAREES, options);
  }
};
export default mockBackendService;
