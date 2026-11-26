import apiClient from "./api";
const LOCAL_MEDIA_KEY = "saree_sansar_uploaded_media";
const readLocalMedia = () => {
  try {
    const raw = localStorage.getItem(LOCAL_MEDIA_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
  }
  return [];
};
const saveLocalMedia = (items) => {
  try {
    localStorage.setItem(LOCAL_MEDIA_KEY, JSON.stringify(items.slice(0, 24)));
  } catch {
  }
};
export const compressImageFile = (file, maxWidth = 1400, quality = 0.84) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const rawDataUrl = reader.result;
      const img = new Image();
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } else {
          resolve(rawDataUrl);
        }
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.readAsDataURL(file);
  });
};
export const uploadService = {
  async listSareeImages() {
    try {
      const res = await apiClient.get("/uploads/saree-images");
      if (Array.isArray(res.data)) {
        return res.data;
      }
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Admin access required to view media library.");
      }
    }
    return readLocalMedia();
  },
  async uploadSareeImage(file) {
    if (file.size > 12 * 1024 * 1024) {
      throw new Error("Image size must be under 12MB.");
    }
    const compressedDataUrl = await compressImageFile(file);
    try {
      const res = await apiClient.post(
        "/uploads/saree-image",
        {
          dataUrl: compressedDataUrl,
          filename: file.name
        },
        { timeout: 6e4 }
      );
      return res.data;
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can upload saree images.");
      }
      if (err?.response?.data?.error) {
        throw new Error(err.response.data.error);
      }
      const fallbackItem = {
        filename: `local-${Date.now()}-${file.name}`,
        url: compressedDataUrl,
        label: file.name.replace(/\.[^.]+$/, ""),
        sizeBytes: compressedDataUrl.length,
        uploadedAt: (/* @__PURE__ */ new Date()).toISOString(),
        isBuiltIn: false
      };
      const existing = readLocalMedia();
      saveLocalMedia([fallbackItem, ...existing]);
      return fallbackItem;
    }
  },
  async deleteSareeImage(filename) {
    try {
      await apiClient.delete(`/uploads/saree-images/${encodeURIComponent(filename)}`);
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        throw new Error(err.response?.data?.error || "Only Admin can delete uploaded images.");
      }
      const existing = readLocalMedia().filter((item) => item.filename !== filename);
      saveLocalMedia(existing);
    }
  }
};
