import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Images,
  Upload,
  Shirt,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Copy,
  Check,
  Search,
  ExternalLink,
  Link as LinkIcon,
  X,
  ImagePlus
} from "lucide-react";
import { heroSlideService } from "../../services/heroSlideService";
import { productService } from "../../services/productService";
import { uploadService } from "../../services/uploadService";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { Button } from "../common/Button";
import { Input } from "../common/Input";
import { Modal } from "../common/Modal";
import toast from "react-hot-toast";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
const formatBytes = (bytes) => {
  if (!bytes) return "Studio asset";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};
export const StorefrontCmsWorkspace = ({
  onDataUpdated
}) => {
  const [activeTab, setActiveTab] = useState("slides");
  const [slides, setSlides] = useState([]);
  const [products, setProducts] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const galleryFileInputRef = useRef(null);
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [slideUrlInput, setSlideUrlInput] = useState("");
  const [slideForm, setSlideForm] = useState({
    image: "",
    headline: "",
    subheadline: "",
    ctaText: "",
    ctaLink: "",
    isActive: false
  });
  const [productQuery, setProductQuery] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("all");
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productUrlInput, setProductUrlInput] = useState("");
  const [inlineDrafts, setInlineDrafts] = useState({});
  const [savingInlineId, setSavingInlineId] = useState(null);
  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    fabric: "",
    color: "",
    price: "",
    originalPrice: "",
    stock: "",
    sku: "",
    description: "",
    images: [],
    isFeatured: false,
    isBestSeller: false,
    blousePieceIncluded: false
  });
  const loadAllCmsData = async () => {
    setLoading(true);
    try {
      const [slidesData, productsData, galleryData] = await Promise.all([
        heroSlideService.fetchAdminSlides().catch(() => heroSlideService.getSlides()),
        productService.getProducts(),
        uploadService.listSareeImages().catch(() => [])
      ]);
      setSlides(slidesData);
      setProducts(productsData);
      setGallery(galleryData);
      const drafts = {};
      productsData.forEach((p) => {
        drafts[p.id] = { price: p.price, stock: p.stock };
      });
      setInlineDrafts(drafts);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    loadAllCmsData();
  }, []);
  const processFileUploads = async (fileList) => {
    if (!fileList || fileList.length === 0) return;
    setUploadingImage(true);
    let uploadedCount = 0;
    try {
      for (const file of Array.from(fileList)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`Skipped "${file.name}" \u2014 please select an image file.`);
          continue;
        }
        const saved = await uploadService.uploadSareeImage(file);
        setGallery((prev) => [saved, ...prev.filter((item) => item.url !== saved.url)]);
        uploadedCount += 1;
      }
      if (uploadedCount > 0) {
        toast.success(
          uploadedCount === 1 ? "Saree image uploaded to Media Library" : `${uploadedCount} saree images uploaded to Media Library`
        );
      }
    } catch (err) {
      toast.error(err?.message || "Failed to upload image");
    } finally {
      setUploadingImage(false);
    }
  };
  const handleCopyUrl = (url) => {
    navigator.clipboard?.writeText(url).catch(() => {
    });
    setCopiedUrl(url);
    toast.success("Image URL copied");
    setTimeout(() => setCopiedUrl(null), 1800);
  };
  const handleDeleteUploadedImage = async (item) => {
    if (item.isBuiltIn) return;
    if (!window.confirm(`Delete uploaded image "${item.label}"?`)) return;
    try {
      await uploadService.deleteSareeImage(item.filename);
      setGallery((prev) => prev.filter((img) => img.filename !== item.filename));
      toast.success("Uploaded image removed");
    } catch (err) {
      toast.error(err?.message || "Could not delete image");
    }
  };
  const openAddSlideModal = (presetImageUrl) => {
    setEditingSlide(null);
    setSlideUrlInput("");
    setSlideForm({
      image: presetImageUrl || "",
      headline: "",
      subheadline: "",
      ctaText: "",
      ctaLink: "",
      isActive: false
    });
    setSlideModalOpen(true);
  };
  const openEditSlideModal = (slide) => {
    setEditingSlide(slide);
    setSlideUrlInput("");
    setSlideForm({
      image: slide.image,
      headline: slide.headline,
      subheadline: slide.subheadline,
      ctaText: slide.ctaText || "Explore Collection",
      ctaLink: slide.ctaLink || "/products",
      isActive: slide.isActive
    });
    setSlideModalOpen(true);
  };
  const handleUploadSlideImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploadingImage(true);
    try {
      const saved = await uploadService.uploadSareeImage(file);
      setGallery((prev) => [saved, ...prev]);
      setSlideForm((prev) => ({ ...prev, image: saved.url }));
      toast.success("Slide image uploaded and selected");
    } catch (err) {
      toast.error(err?.message || "Image upload failed");
    } finally {
      setUploadingImage(false);
    }
  };
  const handleSaveSlide = async (e) => {
    e.preventDefault();
    if (!slideForm.image.trim()) {
      toast.error("Please upload or choose a slide image");
      return;
    }
    if (!slideForm.headline.trim()) {
      toast.error("Please enter a slide headline");
      return;
    }
    const cleanSlidePayload = {
      ...slideForm,
      headline: slideForm.headline.trim(),
      subheadline: slideForm.subheadline.trim(),
      ctaText: slideForm.ctaText.trim() || "Explore Collection",
      ctaLink: slideForm.ctaLink.trim() || "/products"
    };
    try {
      if (editingSlide) {
        const updated = await heroSlideService.updateSlide(editingSlide.id, cleanSlidePayload);
        setSlides(updated);
        toast.success("Hero slide updated");
      } else {
        await heroSlideService.addSlide(cleanSlidePayload);
        const refreshed = await heroSlideService.fetchAdminSlides();
        setSlides(refreshed);
        toast.success("New hero slide published");
      }
      setSlideModalOpen(false);
      setEditingSlide(null);
      setSlideUrlInput("");
      setSlideForm({
        image: "",
        headline: "",
        subheadline: "",
        ctaText: "",
        ctaLink: "",
        isActive: false
      });
      onDataUpdated?.();
    } catch (err) {
      toast.error(err?.message || "Failed to save hero slide");
    }
  };
  const handleMoveSlide = async (id, direction) => {
    try {
      const updated = await heroSlideService.moveSlide(id, direction);
      setSlides(updated);
    } catch (err) {
      toast.error(err?.message || "Failed to reorder slides");
    }
  };
  const handleToggleSlideVisibility = async (slide) => {
    try {
      const updated = await heroSlideService.updateSlide(slide.id, {
        isActive: !slide.isActive
      });
      setSlides(updated);
      toast.success(slide.isActive ? "Slide hidden from storefront" : "Slide is now live");
    } catch (err) {
      toast.error(err?.message || "Failed to update visibility");
    }
  };
  const handleDeleteSlide = async (slide) => {
    if (!window.confirm(`Remove slide "${slide.headline}"?`)) return;
    try {
      const updated = await heroSlideService.deleteSlide(slide.id);
      setSlides(updated);
      toast.success("Slide deleted");
      onDataUpdated?.();
    } catch (err) {
      toast.error(err?.message || "Failed to delete slide");
    }
  };
  const openAddProductModal = (initialImageUrl) => {
    setEditingProduct(null);
    setProductUrlInput("");
    setProductForm({
      name: "",
      category: "",
      fabric: "",
      color: "",
      price: "",
      originalPrice: "",
      stock: "",
      sku: "",
      description: "",
      images: initialImageUrl ? [initialImageUrl] : [],
      isFeatured: false,
      isBestSeller: false,
      blousePieceIncluded: false
    });
    setProductModalOpen(true);
  };
  const openEditProductModal = (product) => {
    setEditingProduct(product);
    setProductUrlInput("");
    setProductForm({
      name: product.name,
      category: product.category,
      fabric: product.fabric,
      color: product.color,
      price: product.price,
      originalPrice: product.originalPrice,
      stock: product.stock,
      sku: product.sku,
      description: product.description,
      images: product.images?.length ? [...product.images] : [heroBridalImg],
      isFeatured: Boolean(product.isFeatured),
      isBestSeller: Boolean(product.isBestSeller),
      blousePieceIncluded: product.blousePieceIncluded
    });
    setProductModalOpen(true);
  };
  const handleUploadProductImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploadingImage(true);
    try {
      const saved = await uploadService.uploadSareeImage(file);
      setGallery((prev) => [saved, ...prev]);
      setProductForm((prev) => ({
        ...prev,
        images: [...prev.images, saved.url]
      }));
      toast.success("Saree photo uploaded and attached");
    } catch (err) {
      toast.error(err?.message || "Failed to upload product photo");
    } finally {
      setUploadingImage(false);
    }
  };
  const handleSaveProductModal = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!productForm.category) {
      toast.error("Please select a saree category");
      return;
    }
    if (productForm.price === "" || Number(productForm.price) <= 0) {
      toast.error("Please enter a valid selling price");
      return;
    }
    if (productForm.stock === "" || Number(productForm.stock) < 0) {
      toast.error("Please enter stock quantity");
      return;
    }
    if (productForm.images.length === 0) {
      toast.error("Please attach at least one saree image");
      return;
    }
    const numericPrice = Number(productForm.price);
    const numericOriginalPrice = productForm.originalPrice === "" ? numericPrice : Number(productForm.originalPrice);
    const numericStock = Number(productForm.stock);
    const payload = {
      ...productForm,
      name: productForm.name.trim(),
      price: numericPrice,
      originalPrice: numericOriginalPrice,
      stock: numericStock
    };
    try {
      if (editingProduct) {
        const updated = await productService.updateProduct(editingProduct.id, payload);
        setProducts((prev) => prev.map((p) => p.id === updated.id ? updated : p));
        toast.success("Product listing updated");
      } else {
        const created = await productService.createProduct(payload);
        setProducts((prev) => [created, ...prev]);
        toast.success("New saree listing published");
      }
      setProductModalOpen(false);
      setEditingProduct(null);
      setProductUrlInput("");
      setProductForm({
        name: "",
        category: "",
        fabric: "",
        color: "",
        price: "",
        originalPrice: "",
        stock: "",
        sku: "",
        description: "",
        images: [],
        isFeatured: false,
        isBestSeller: false,
        blousePieceIncluded: false
      });
      onDataUpdated?.();
    } catch (err) {
      toast.error(err?.message || "Failed to save product listing");
    }
  };
  const handleInlineSaveProduct = async (product) => {
    const draft = inlineDrafts[product.id];
    if (!draft) return;
    setSavingInlineId(product.id);
    try {
      const updated = await productService.updateProduct(product.id, {
        price: Number(draft.price),
        stock: Number(draft.stock)
      });
      setProducts((prev) => prev.map((p) => p.id === updated.id ? updated : p));
      toast.success(`Updated price & stock for ${product.name}`);
      onDataUpdated?.();
    } catch (err) {
      toast.error(err?.message || "Could not save quick edits");
    } finally {
      setSavingInlineId(null);
    }
  };
  const handleDeleteProduct = async (product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalogue?`)) return;
    try {
      await productService.deleteProduct(product.id);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      toast.success("Product listing deleted");
      onDataUpdated?.();
    } catch (err) {
      toast.error(err?.message || "Could not delete product");
    }
  };
  const filteredProducts = products.filter((p) => {
    const q = productQuery.toLowerCase().trim();
    const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.fabric.toLowerCase().includes(q);
    const matchesCategory = productCategoryFilter === "all" || p.category === productCategoryFilter;
    return matchesSearch && matchesCategory;
  });
  const activeSlidesCount = slides.filter((s) => s.isActive).length;
  return <section
    aria-label="Storefront Content Management Studio"
    className="bg-white rounded-xl border border-stone-200 overflow-hidden"
  >
      {
    /* Top CMS Navigation Bar */
  }
      <div className="px-5 py-4 border-b border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg sm:text-xl font-bold text-stone-900">
            Storefront CMS Studio
          </h2>
          <p className="text-xs text-stone-500 mt-0.5 tabular-nums">
            <span>{activeSlidesCount} active hero slides</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{gallery.length} saree photos</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{products.length} product listings</span>
          </p>
        </div>

        {
    /* Segmented CMS Section Switcher */
  }
        <div
    role="tablist"
    aria-label="CMS Sections"
    className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto no-scrollbar"
  >
          <button
    type="button"
    role="tab"
    aria-selected={activeTab === "slides"}
    onClick={() => setActiveTab("slides")}
    className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${activeTab === "slides" ? "bg-white text-[#6b1426] shadow-2xs" : "text-stone-600 hover:text-stone-900"}`}
  >
            <Images className="w-3.5 h-3.5" />
            <span>Hero Slides</span>
          </button>

          <button
    type="button"
    role="tab"
    aria-selected={activeTab === "images"}
    onClick={() => setActiveTab("images")}
    className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${activeTab === "images" ? "bg-white text-[#6b1426] shadow-2xs" : "text-stone-600 hover:text-stone-900"}`}
  >
            <Upload className="w-3.5 h-3.5" />
            <span>Saree Image Uploads</span>
          </button>

          <button
    type="button"
    role="tab"
    aria-selected={activeTab === "products"}
    onClick={() => setActiveTab("products")}
    className={`px-3.5 py-2 min-h-[40px] rounded-md text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${activeTab === "products" ? "bg-white text-[#6b1426] shadow-2xs" : "text-stone-600 hover:text-stone-900"}`}
  >
            <Shirt className="w-3.5 h-3.5" />
            <span>Product Listings</span>
          </button>
        </div>
      </div>

      {
    /* CMS Body */
  }
      <div className="p-5 sm:p-6">
        {loading ? <div className="space-y-3">
            {[1, 2, 3].map((row) => <div key={row} className="h-20 rounded-lg bg-stone-100 animate-pulse" />)}
          </div> : null}

        {
    /* ============================================================ */
  }
        {
    /* TAB 1: HERO SLIDES CMS                                       */
  }
        {
    /* ============================================================ */
  }
        {!loading && activeTab === "slides" && <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-stone-600">
                Manage the rotating saree banners displayed at the top of the consumer homepage.
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <Link
    to="/"
    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] border border-stone-200 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-50 whitespace-nowrap"
  >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Preview Storefront</span>
                </Link>
                <Button
    size="sm"
    onClick={() => openAddSlideModal()}
    className="min-h-[40px] whitespace-nowrap"
  >
                  <Plus className="w-4 h-4 mr-1.5" />
                  <span>Add Hero Slide</span>
                </Button>
              </div>
            </div>

            {slides.length === 0 ? <div className="py-12 text-center border border-dashed border-stone-300 rounded-xl space-y-3">
                <p className="text-sm font-medium text-stone-700">No hero slides configured</p>
                <Button size="sm" onClick={() => openAddSlideModal()}>
                  Create First Slide
                </Button>
              </div> : <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden">
                {slides.map((slide, index) => <div
    key={slide.id}
    className={`p-4 flex flex-col md:flex-row items-start md:items-center gap-4 transition-colors ${slide.isActive ? "bg-white" : "bg-stone-50/80 opacity-75"}`}
  >
                    <div className="w-full md:w-44 h-28 rounded-lg overflow-hidden bg-stone-900 border border-stone-200 shrink-0">
                      <img
    src={resolveProductImage(slide.image)}
    alt={slide.headline}
    onError={handleImageError}
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover"
  />
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="text-[11px] font-medium text-stone-500 tabular-nums">
                        <span>Slide {index + 1}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className={slide.isActive ? "text-emerald-700 font-semibold" : "text-stone-500"}>
                          {slide.isActive ? "Visible on Homepage" : "Hidden"}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono">{slide.ctaLink || "/products"}</span>
                      </div>
                      <h3 className="font-serif text-base font-bold text-stone-900 leading-snug">
                        {slide.headline}
                      </h3>
                      {slide.subheadline && <p className="text-xs text-stone-600 line-clamp-1">{slide.subheadline}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
    type="button"
    onClick={() => handleMoveSlide(slide.id, "up")}
    disabled={index === 0}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
    title="Move Up"
  >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
    type="button"
    onClick={() => handleMoveSlide(slide.id, "down")}
    disabled={index === slides.length - 1}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-stone-200 rounded-lg text-stone-600 hover:bg-stone-50 disabled:opacity-40 cursor-pointer"
    title="Move Down"
  >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
    type="button"
    onClick={() => handleToggleSlideVisibility(slide)}
    className="min-h-[40px] px-3 border border-stone-200 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-50 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
  >
                        {slide.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        <span>{slide.isActive ? "Hide" : "Show"}</span>
                      </button>
                      <button
    type="button"
    onClick={() => openEditSlideModal(slide)}
    className="min-h-[40px] px-3 border border-stone-200 rounded-lg text-xs font-semibold text-[#6b1426] hover:bg-rose-50/40 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
  >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
    type="button"
    onClick={() => handleDeleteSlide(slide)}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-stone-200 rounded-lg text-rose-700 hover:bg-rose-50 cursor-pointer"
    title="Delete Slide"
  >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>)}
              </div>}
          </div>}

        {
    /* ============================================================ */
  }
        {
    /* TAB 2: SAREE IMAGE UPLOADS & MEDIA LIBRARY                   */
  }
        {
    /* ============================================================ */
  }
        {!loading && activeTab === "images" && <div className="space-y-6">
            {
    /* Upload Dropzone */
  }
            <div
    onDragOver={(e) => {
      e.preventDefault();
      setDragOver(true);
    }}
    onDragLeave={() => setDragOver(false)}
    onDrop={(e) => {
      e.preventDefault();
      setDragOver(false);
      processFileUploads(e.dataTransfer.files);
    }}
    className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center transition-colors ${dragOver ? "border-[#6b1426] bg-rose-50/40" : "border-stone-300 bg-stone-50/60 hover:border-stone-400"}`}
  >
              <input
    ref={galleryFileInputRef}
    type="file"
    accept="image/*"
    multiple
    onChange={(e) => {
      processFileUploads(e.target.files);
      e.target.value = "";
    }}
    className="hidden"
  />
              <div className="w-11 h-11 rounded-xl bg-white border border-stone-200 text-[#6b1426] flex items-center justify-center mx-auto mb-3">
                <ImagePlus className="w-5 h-5" />
              </div>
              <h3 className="font-serif text-base font-bold text-stone-900">
                Upload New Saree Images
              </h3>
              <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                Drag and drop saree photographs here or choose files from your device. Photos are automatically optimized and stored on the server for slides and product listings.
              </p>
              <div className="mt-4">
                <Button
    type="button"
    size="sm"
    isLoading={uploadingImage}
    onClick={() => galleryFileInputRef.current?.click()}
    className="min-h-[44px]"
  >
                  <Upload className="w-4 h-4 mr-1.5" />
                  <span>Select Saree Photos</span>
                </Button>
              </div>
            </div>

            {
    /* Uploaded Media Grid */
  }
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">
                  Saree Media Library ({gallery.length})
                </h3>
                <span className="text-xs text-stone-500">
                  Use any photo directly in a Hero Slide or Product Listing
                </span>
              </div>

              {gallery.length === 0 ? <div className="py-10 text-center border border-stone-200 rounded-xl text-xs text-stone-500">
                  No images in media library yet. Upload your first saree photo above.
                </div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {gallery.map((item) => <div
    key={item.filename}
    className="border border-stone-200 rounded-xl overflow-hidden bg-white flex flex-col justify-between"
  >
                      <div className="aspect-[4/3] bg-stone-100 overflow-hidden">
                        <img
    src={resolveProductImage(item.url)}
    alt={item.label}
    onError={handleImageError}
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover"
  />
                      </div>

                      <div className="p-3 space-y-2.5">
                        <div>
                          <p className="text-xs font-semibold text-stone-900 truncate capitalize" title={item.label}>
                            {item.label}
                          </p>
                          <p className="text-[11px] text-stone-500 font-mono tabular-nums mt-0.5">
                            {formatBytes(item.sizeBytes)} · {item.isBuiltIn ? "Built-in" : "Uploaded"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          <button
    type="button"
    onClick={() => openAddSlideModal(item.url)}
    className="flex-1 min-h-[36px] px-2.5 py-1.5 border border-stone-200 hover:border-[#6b1426] hover:text-[#6b1426] rounded-md text-[11px] font-semibold text-stone-700 whitespace-nowrap cursor-pointer"
  >
                            Use in Slide
                          </button>
                          <button
    type="button"
    onClick={() => openAddProductModal(item.url)}
    className="flex-1 min-h-[36px] px-2.5 py-1.5 border border-stone-200 hover:border-[#6b1426] hover:text-[#6b1426] rounded-md text-[11px] font-semibold text-stone-700 whitespace-nowrap cursor-pointer"
  >
                            New Product
                          </button>
                          <button
    type="button"
    onClick={() => handleCopyUrl(item.url)}
    className="min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 rounded-md text-stone-600 hover:bg-stone-50 cursor-pointer"
    title="Copy Image Path"
  >
                            {copiedUrl === item.url ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          {!item.isBuiltIn && <button
    type="button"
    onClick={() => handleDeleteUploadedImage(item)}
    className="min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 rounded-md text-rose-700 hover:bg-rose-50 cursor-pointer"
    title="Delete Upload"
  >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>}
                        </div>
                      </div>
                    </div>)}
                </div>}
            </div>
          </div>}

        {
    /* ============================================================ */
  }
        {
    /* TAB 3: PRODUCT LISTINGS CMS                                  */
  }
        {
    /* ============================================================ */
  }
        {!loading && activeTab === "products" && <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-col sm:flex-row gap-2.5 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
    type="text"
    placeholder="Search sarees by name, SKU, or fabric..."
    value={productQuery}
    onChange={(e) => setProductQuery(e.target.value)}
    className="w-full pl-9 pr-3 py-2 min-h-[40px] text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
  />
                </div>
                <select
    value={productCategoryFilter}
    onChange={(e) => setProductCategoryFilter(e.target.value)}
    className="px-3 py-2 min-h-[40px] text-xs border border-stone-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
  >
                  <option value="all">All Categories</option>
                  <option value="banarasi-silk">Banarasi Silk</option>
                  <option value="kanjivaram-silk">Kanjivaram Silk</option>
                  <option value="chanderi-organza">Chanderi &amp; Organza</option>
                  <option value="georgette-chiffon">Georgette &amp; Chiffon</option>
                  <option value="bridal-heritage">Bridal Heritage</option>
                </select>
              </div>

              <Button
    size="sm"
    onClick={() => openAddProductModal()}
    className="min-h-[40px] whitespace-nowrap shrink-0"
  >
                <Plus className="w-4 h-4 mr-1.5" />
                <span>Add Product Listing</span>
              </Button>
            </div>

            {filteredProducts.length === 0 ? <div className="py-12 text-center border border-dashed border-stone-300 rounded-xl space-y-2">
                <p className="text-sm font-medium text-stone-700">No saree listings match your filter</p>
                <Button
    size="sm"
    variant="outline"
    onClick={() => {
      setProductQuery("");
      setProductCategoryFilter("all");
    }}
  >
                  Clear Filters
                </Button>
              </div> : <div className="border border-stone-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-50 text-stone-600 font-semibold border-b border-stone-200">
                      <tr>
                        <th className="px-4 py-3">Saree Listing</th>
                        <th className="px-4 py-3">Quick Price (INR)</th>
                        <th className="px-4 py-3">Stock</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {filteredProducts.map((product) => {
    const draft = inlineDrafts[product.id] || {
      price: product.price,
      stock: product.stock
    };
    const isDirty = draft.price !== product.price || draft.stock !== product.stock;
    return <tr key={product.id} className="hover:bg-stone-50/70 transition-colors">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <img
      src={resolveProductImage(product.images?.[0])}
      alt={product.name}
      onError={handleImageError}
      referrerPolicy="no-referrer"
      className="w-11 h-14 rounded-md object-cover border border-stone-200 shrink-0"
    />
                                <div className="min-w-0 max-w-[240px]">
                                  <p className="font-semibold text-stone-900 truncate" title={product.name}>
                                    {product.name}
                                  </p>
                                  <p className="text-[11px] text-stone-500 truncate">
                                    <span>{product.fabric}</span>
                                    <span className="mx-1" aria-hidden="true">·</span>
                                    <span className="font-mono">{product.sku}</span>
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-3">
                              <input
      type="number"
      min={0}
      value={draft.price}
      onChange={(e) => setInlineDrafts((prev) => ({
        ...prev,
        [product.id]: {
          ...draft,
          price: Number(e.target.value)
        }
      }))}
      className="w-24 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-stone-200 rounded-md focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
    />
                            </td>

                            <td className="px-4 py-3">
                              <input
      type="number"
      min={0}
      value={draft.stock}
      onChange={(e) => setInlineDrafts((prev) => ({
        ...prev,
        [product.id]: {
          ...draft,
          stock: Number(e.target.value)
        }
      }))}
      className="w-20 px-2.5 py-1.5 text-xs font-mono tabular-nums border border-stone-200 rounded-md focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
    />
                            </td>

                            <td className="px-4 py-3 text-[11px] text-stone-600 whitespace-nowrap">
                              <span className={product.stock <= 5 ? "text-amber-700 font-semibold" : "text-emerald-700 font-semibold"}>
                                {product.stock === 0 ? "Out of stock" : product.stock <= 5 ? "Low stock" : "In stock"}
                              </span>
                              {(product.isFeatured || product.isBestSeller) && <span className="text-stone-400">
                                  {" \xB7 "}
                                  {product.isBestSeller ? "Bestseller" : "Featured"}
                                </span>}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {isDirty && <button
      type="button"
      disabled={savingInlineId === product.id}
      onClick={() => handleInlineSaveProduct(product)}
      className="px-2.5 py-1.5 min-h-[36px] bg-[#6b1426] text-white rounded-md text-[11px] font-semibold hover:bg-[#520f1d] cursor-pointer whitespace-nowrap"
    >
                                    {savingInlineId === product.id ? "Saving..." : "Save"}
                                  </button>}
                                <button
      type="button"
      onClick={() => openEditProductModal(product)}
      className="px-2.5 py-1.5 min-h-[36px] border border-stone-200 rounded-md text-[11px] font-semibold text-stone-700 hover:bg-stone-50 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
    >
                                  <Edit2 className="w-3.5 h-3.5" />
                                  <span>Edit Full</span>
                                </button>
                                <button
      type="button"
      onClick={() => handleDeleteProduct(product)}
      className="min-w-[36px] min-h-[36px] flex items-center justify-center border border-stone-200 rounded-md text-rose-700 hover:bg-rose-50 cursor-pointer"
      title="Delete Listing"
    >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>;
  })}
                    </tbody>
                  </table>
                </div>
              </div>}
          </div>}
      </div>

      {
    /* ============================================================ */
  }
      {
    /* MODAL: ADD / EDIT HERO SLIDE                                 */
  }
      {
    /* ============================================================ */
  }
      <Modal
    isOpen={slideModalOpen}
    onClose={() => setSlideModalOpen(false)}
    title={editingSlide ? "Edit Hero Slide" : "Add Hero Slide"}
    maxWidth="lg"
  >
        <form onSubmit={handleSaveSlide} className="space-y-4">
          <div className="relative h-44 rounded-xl overflow-hidden bg-stone-900 border border-stone-200">
            {slideForm.image ? <img
    src={resolveProductImage(slideForm.image)}
    alt="Slide preview"
    onError={handleImageError}
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover"
  /> : <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                No slide image selected yet
              </div>}
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
            <div className="absolute inset-0 p-5 flex flex-col justify-center max-w-md space-y-1">
              <p className="font-serif text-lg font-bold text-white line-clamp-2">
                {slideForm.headline || "Slide Headline Preview"}
              </p>
              <p className="font-serif text-xs text-[#f2ce6e] italic line-clamp-2">
                {slideForm.subheadline || "Slide subtitle description"}
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-stone-700">
              Slide Image
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] bg-[#6b1426] hover:bg-[#520f1d] text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingImage ? "Uploading..." : "Upload Photo"}</span>
                <input
    type="file"
    accept="image/*"
    onChange={handleUploadSlideImage}
    className="hidden"
  />
              </label>
              <div className="flex-1 flex gap-2">
                <input
    type="text"
    value={slideUrlInput}
    onChange={(e) => setSlideUrlInput(e.target.value)}
    placeholder="Or paste image URL /uploads/..."
    className="flex-1 px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
  />
                <button
    type="button"
    onClick={() => {
      if (!slideUrlInput.trim()) return;
      setSlideForm((prev) => ({ ...prev, image: slideUrlInput.trim() }));
      setSlideUrlInput("");
    }}
    className="px-3 py-2 border border-stone-200 bg-stone-50 hover:bg-stone-100 rounded-lg text-xs font-semibold text-stone-700 inline-flex items-center gap-1 cursor-pointer"
  >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Apply</span>
                </button>
              </div>
            </div>

            {
    /* Quick Pick from Uploaded Media Gallery */
  }
            {gallery.length > 0 && <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {gallery.slice(0, 8).map((img) => <button
    key={img.filename}
    type="button"
    onClick={() => setSlideForm((prev) => ({ ...prev, image: img.url }))}
    className={`shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-md border text-[11px] cursor-pointer ${slideForm.image === img.url ? "border-[#6b1426] bg-rose-50 text-[#6b1426] font-semibold" : "border-stone-200 text-stone-600"}`}
  >
                    <img
    src={resolveProductImage(img.url)}
    alt={img.label}
    className="w-5 h-5 rounded object-cover"
  />
                    <span className="max-w-[100px] truncate capitalize">{img.label}</span>
                  </button>)}
              </div>}
          </div>

          <Input
    label="Headline"
    required
    value={slideForm.headline}
    onChange={(e) => setSlideForm({ ...slideForm, headline: e.target.value })}
    placeholder="e.g. Pure Kosa & Handloom Silk Sarees"
  />

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Subheadline
            </label>
            <textarea
    rows={2}
    value={slideForm.subheadline}
    onChange={(e) => setSlideForm({ ...slideForm, subheadline: e.target.value })}
    placeholder="Handwoven heritage sarees crafted by master artisans."
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
  />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
    label="Button Text"
    value={slideForm.ctaText}
    onChange={(e) => setSlideForm({ ...slideForm, ctaText: e.target.value })}
  />
            <Input
    label="Button Link"
    value={slideForm.ctaLink}
    onChange={(e) => setSlideForm({ ...slideForm, ctaLink: e.target.value })}
  />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
            <input
    type="checkbox"
    checked={slideForm.isActive}
    onChange={(e) => setSlideForm({ ...slideForm, isActive: e.target.checked })}
    className="accent-[#6b1426]"
  />
            <span>Publish immediately on storefront homepage</span>
          </label>

          <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setSlideModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingSlide ? "Save Slide Changes" : "Publish Hero Slide"}
            </Button>
          </div>
        </form>
      </Modal>

      {
    /* ============================================================ */
  }
      {
    /* MODAL: ADD / EDIT PRODUCT LISTING                            */
  }
      {
    /* ============================================================ */
  }
      <Modal
    isOpen={productModalOpen}
    onClose={() => setProductModalOpen(false)}
    title={editingProduct ? "Edit Product Listing" : "Add New Saree Listing"}
    maxWidth="xl"
  >
        <form onSubmit={handleSaveProductModal} className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
          <Input
    label="Saree Title"
    required
    value={productForm.name}
    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
    placeholder="e.g. Champa Pure Handloom Kosa Silk Saree"
  />

          <div className="p-3.5 border border-stone-200 rounded-xl space-y-3 bg-stone-50/50">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-800">
                Product Photography ({productForm.images.length})
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <label className="inline-flex items-center justify-center gap-2 px-3.5 py-2 min-h-[40px] bg-[#6b1426] hover:bg-[#520f1d] text-white text-xs font-semibold rounded-lg cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingImage ? "Uploading..." : "Upload Saree Photo"}</span>
                <input
    type="file"
    accept="image/*"
    onChange={handleUploadProductImage}
    className="hidden"
  />
              </label>

              <div className="flex-1 flex gap-2">
                <input
    type="text"
    value={productUrlInput}
    onChange={(e) => setProductUrlInput(e.target.value)}
    placeholder="Or paste image URL /uploads/..."
    className="flex-1 px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
  />
                <button
    type="button"
    onClick={() => {
      if (!productUrlInput.trim()) return;
      setProductForm((prev) => ({
        ...prev,
        images: [...prev.images, productUrlInput.trim()]
      }));
      setProductUrlInput("");
    }}
    className="px-3 py-2 border border-stone-200 bg-white hover:bg-stone-50 rounded-lg text-xs font-semibold text-stone-700 cursor-pointer"
  >
                  Attach
                </button>
              </div>
            </div>

            {
    /* Pick from Media Library */
  }
            {gallery.length > 0 && <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {gallery.slice(0, 8).map((img) => <button
    key={img.filename}
    type="button"
    onClick={() => {
      if (!productForm.images.includes(img.url)) {
        setProductForm((prev) => ({
          ...prev,
          images: [...prev.images, img.url]
        }));
      }
    }}
    className="shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-md border border-stone-200 bg-white hover:border-[#6b1426] text-[11px] text-stone-700 cursor-pointer"
  >
                    <img
    src={resolveProductImage(img.url)}
    alt={img.label}
    className="w-5 h-5 rounded object-cover"
  />
                    <span className="max-w-[95px] truncate capitalize">+ {img.label}</span>
                  </button>)}
              </div>}

            {productForm.images.length > 0 && <div className="flex flex-wrap gap-2.5 pt-2 border-t border-stone-200">
                {productForm.images.map((imgUrl, idx) => <div
    key={`${imgUrl}-${idx}`}
    className="relative w-16 h-20 rounded-lg overflow-hidden border border-stone-200 bg-white"
  >
                    <img
    src={resolveProductImage(imgUrl)}
    alt={`Product ${idx + 1}`}
    onError={handleImageError}
    className="w-full h-full object-cover"
  />
                    <button
    type="button"
    onClick={() => setProductForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx)
    }))}
    className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/75 text-white flex items-center justify-center cursor-pointer"
    title="Remove image"
  >
                      <X className="w-3 h-3" />
                    </button>
                  </div>)}
              </div>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Category
              </label>
              <select
    value={productForm.category}
    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
    required
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg bg-white"
  >
                <option value="">-- Select Category --</option>
                <option value="banarasi-silk">Banarasi Silk</option>
                <option value="kanjivaram-silk">Kanjivaram Silk</option>
                <option value="chanderi-organza">Chanderi &amp; Organza</option>
                <option value="georgette-chiffon">Georgette &amp; Chiffon</option>
                <option value="bridal-heritage">Bridal Heritage</option>
                <option value="handloom-cotton">Handloom Cotton</option>
              </select>
            </div>

            <Input
    label="Fabric"
    placeholder="e.g. Pure Katan Silk"
    value={productForm.fabric}
    onChange={(e) => setProductForm({ ...productForm, fabric: e.target.value })}
  />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
    label="Selling Price (INR)"
    type="number"
    required
    placeholder="e.g. 14999"
    value={productForm.price}
    onChange={(e) => setProductForm({
      ...productForm,
      price: e.target.value === "" ? "" : Number(e.target.value)
    })}
  />
            <Input
    label="Original MRP (INR)"
    type="number"
    placeholder="e.g. 19999"
    value={productForm.originalPrice}
    onChange={(e) => setProductForm({
      ...productForm,
      originalPrice: e.target.value === "" ? "" : Number(e.target.value)
    })}
  />
            <Input
    label="Stock Units"
    type="number"
    required
    placeholder="e.g. 10"
    value={productForm.stock}
    onChange={(e) => setProductForm({
      ...productForm,
      stock: e.target.value === "" ? "" : Number(e.target.value)
    })}
  />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
    label="SKU"
    value={productForm.sku}
    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
  />
            <Input
    label="Color"
    value={productForm.color}
    onChange={(e) => setProductForm({ ...productForm, color: e.target.value })}
  />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1.5">
              Description
            </label>
            <textarea
    rows={3}
    value={productForm.description}
    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
    className="w-full px-3 py-2 text-xs border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#6b1426]"
  />
          </div>

          <div className="flex flex-wrap gap-5 text-xs text-stone-700">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={productForm.isFeatured}
    onChange={(e) => setProductForm({ ...productForm, isFeatured: e.target.checked })}
    className="accent-[#6b1426]"
  />
              <span>Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={productForm.isBestSeller}
    onChange={(e) => setProductForm({ ...productForm, isBestSeller: e.target.checked })}
    className="accent-[#6b1426]"
  />
              <span>Bestseller</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={productForm.blousePieceIncluded}
    onChange={(e) => setProductForm({ ...productForm, blousePieceIncluded: e.target.checked })}
    className="accent-[#6b1426]"
  />
              <span>Blouse Piece Included</span>
            </label>
          </div>

          <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setProductModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingProduct ? "Save Product Listing" : "Publish Saree Listing"}
            </Button>
          </div>
        </form>
      </Modal>
    </section>;
};
