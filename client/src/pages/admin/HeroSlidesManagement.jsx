import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Plus,
  Trash2,
  Edit2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Upload,
  Link as LinkIcon,
  RotateCcw,
  Images,
  ExternalLink,
  Sparkles,
  ShieldAlert
} from "lucide-react";
import { heroSlideService } from "../../services/heroSlideService";
import { productService } from "../../services/productService";
import { uploadService } from "../../services/uploadService";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { Modal } from "../../components/common/Modal";
import toast from "react-hot-toast";
import heroPalaceImg from "../../assets/images/hero_saree_royal_palace_1792385155671.jpg";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import kanjivaramImg from "../../assets/images/saree_kanjivaram_gold_1791698990300.jpg";
import banarasiBlueImg from "../../assets/images/saree_banarasi_blue_1791699014715.jpg";
import chanderiImg from "../../assets/images/saree_chanderi_pastel_1791699001746.jpg";
const PRESET_SLIDE_IMAGES = [
  { label: "Royal Palace Saree", url: heroPalaceImg },
  { label: "Bridal Crimson Silk", url: heroBridalImg },
  { label: "Gold Kanjivaram", url: kanjivaramImg },
  { label: "Midnight Royal Blue", url: banarasiBlueImg },
  { label: "Chanderi Pastel", url: chanderiImg }
];
export const HeroSlidesManagement = () => {
  const { isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [slides, setSlides] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSlide, setEditingSlide] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [selectedCatalogProductId, setSelectedCatalogProductId] = useState("");
  const [form, setForm] = useState({
    image: "",
    headline: "",
    subheadline: "",
    ctaText: "",
    ctaLink: "",
    isActive: false
  });
  const loadSlides = async () => {
    if (!isAdmin) return [];
    try {
      const data = await heroSlideService.fetchAdminSlides();
      setSlides(data);
      return data;
    } catch {
      const fallback = heroSlideService.getSlides();
      setSlides(fallback);
      return fallback;
    }
  };
  useEffect(() => {
    if (!isAdmin) return;
    loadSlides().then((loadedSlides) => {
      const editId = searchParams.get("edit");
      const action = searchParams.get("action");
      if (editId && loadedSlides.length > 0) {
        const target = loadedSlides.find((s) => s.id === editId);
        if (target) {
          setEditingSlide(target);
          setSelectedCatalogProductId("");
          setImageUrlInput("");
          setForm({
            image: target.image,
            headline: target.headline,
            subheadline: target.subheadline,
            ctaText: target.ctaText || "Explore Collection",
            ctaLink: target.ctaLink || "/products",
            isActive: target.isActive
          });
          setIsModalOpen(true);
          setSearchParams({}, { replace: true });
        }
      } else if (action === "add") {
        handleOpenAdd();
        setSearchParams({}, { replace: true });
      }
    });
    productService.getProducts().then(setProducts).catch(() => {
    });
  }, [isAdmin]);
  if (!isAdmin) {
    return <div className="max-w-lg mx-auto my-12 bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h2 className="font-serif text-xl font-bold text-stone-900">Admin Access Only</h2>
        <p className="text-xs text-stone-600">
          Hero slides sirf Admin hi edit aur manage kar sakta hai.
        </p>
      </div>;
  }
  const handleOpenAdd = () => {
    setEditingSlide(null);
    setSelectedCatalogProductId("");
    setImageUrlInput("");
    setForm({
      image: "",
      headline: "",
      subheadline: "",
      ctaText: "",
      ctaLink: "",
      isActive: false
    });
    setIsModalOpen(true);
  };
  const handleOpenEdit = (slide) => {
    setEditingSlide(slide);
    setSelectedCatalogProductId("");
    setImageUrlInput("");
    setForm({
      image: slide.image,
      headline: slide.headline,
      subheadline: slide.subheadline,
      ctaText: slide.ctaText || "Explore Collection",
      ctaLink: slide.ctaLink || "/products",
      isActive: slide.isActive
    });
    setIsModalOpen(true);
  };
  const handleSelectCatalogProduct = (productId) => {
    setSelectedCatalogProductId(productId);
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    setForm((prev) => ({
      ...prev,
      image: prod.images?.[0] || prev.image,
      headline: prod.name,
      subheadline: `${prod.fabric} \u2022 ${prod.color} \u2014 Handcrafted heirloom weave from our looms.`,
      ctaText: "Shop This Saree",
      ctaLink: `/products/${prod.slug || prod.id}`
    }));
    toast.success(`"${prod.name}" details filled into slide!`);
  };
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try {
      const saved = await uploadService.uploadSareeImage(file);
      setForm((prev) => ({ ...prev, image: saved.url }));
      toast.success("Saree photo uploaded & optimized!");
    } catch (err) {
      toast.error(err?.message || "Image upload failed");
    }
  };
  const handleApplyImageUrl = () => {
    if (!imageUrlInput.trim()) {
      toast.error("Please enter a valid image URL");
      return;
    }
    setForm((prev) => ({ ...prev, image: imageUrlInput.trim() }));
    setImageUrlInput("");
    toast.success("Image URL applied!");
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.headline.trim()) {
      toast.error("Please enter a slide headline");
      return;
    }
    if (!form.image.trim()) {
      toast.error("Please upload or choose a saree image");
      return;
    }
    try {
      if (editingSlide) {
        await heroSlideService.updateSlide(editingSlide.id, {
          image: form.image,
          headline: form.headline.trim(),
          subheadline: form.subheadline.trim(),
          ctaText: form.ctaText.trim() || "Explore Collection",
          ctaLink: form.ctaLink.trim() || "/products",
          isActive: form.isActive
        });
        toast.success("Slide updated on homepage!");
      } else {
        await heroSlideService.addSlide({
          image: form.image,
          headline: form.headline.trim(),
          subheadline: form.subheadline.trim(),
          ctaText: form.ctaText.trim() || "Explore Collection",
          ctaLink: form.ctaLink.trim() || "/products",
          isActive: form.isActive
        });
        toast.success("New saree added to homepage slideshow!");
      }
      setIsModalOpen(false);
      await loadSlides();
    } catch (err) {
      toast.error(err?.message || "Only Admin can modify hero slides");
    }
  };
  const handleToggleActive = async (slide) => {
    try {
      await heroSlideService.updateSlide(slide.id, { isActive: !slide.isActive });
      await loadSlides();
      toast.success(slide.isActive ? "Slide hidden from homepage" : "Slide is now live on homepage");
    } catch (err) {
      toast.error(err?.message || "Only Admin can update hero slides");
    }
  };
  const handleMove = async (id, direction) => {
    try {
      await heroSlideService.moveSlide(id, direction);
      await loadSlides();
    } catch (err) {
      toast.error(err?.message || "Only Admin can reorder hero slides");
    }
  };
  const handleDelete = async (slide) => {
    if (window.confirm(`Delete slide "${slide.headline}"?`)) {
      try {
        await heroSlideService.deleteSlide(slide.id);
        await loadSlides();
        toast.success("Slide removed");
      } catch (err) {
        toast.error(err?.message || "Only Admin can delete hero slides");
      }
    }
  };
  const handleResetDefaults = async () => {
    if (window.confirm("Restore all 5 default heritage saree slides?")) {
      try {
        await heroSlideService.resetDefaults();
        await loadSlides();
        toast.success("Default slides restored");
      } catch (err) {
        toast.error(err?.message || "Only Admin can reset hero slides");
      }
    }
  };
  const activeCount = slides.filter((s) => s.isActive).length;
  return <div className="space-y-6">
      {
    /* Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 flex items-center gap-2.5">
            <Images className="w-6 h-6 text-[#881930] shrink-0" />
            <span>Homepage Hero Slideshow</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Yahan se Home Page ke sabse aage slide hone wali sarees add, edit, reorder aur manage karein ({activeCount} active).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
    to="/"
    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[44px] bg-white border border-stone-300 text-stone-700 text-xs font-semibold rounded-lg hover:bg-stone-50 transition-colors"
  >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Live Storefront</span>
          </Link>
          <Button onClick={handleResetDefaults} variant="outline" size="sm" className="min-h-[44px]">
            <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
            <span>Reset Defaults</span>
          </Button>
          <Button onClick={handleOpenAdd} size="md" className="min-h-[44px]">
            <Plus className="w-4 h-4 mr-1.5" />
            <span>Add New Slide</span>
          </Button>
        </div>
      </div>

      {
    /* Quick Hindi/Hinglish Guide Box */
  }
      <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 space-y-1">
        <p className="font-bold text-[#6b1426]">
          Kaise Edit aur Add Karein (Only Admin):
        </p>
        <p className="text-stone-700 leading-relaxed">
          • Kisi bhi slide ko badalne ke liye uske niche <strong>Edit</strong> button par click karein, nayi photo upload karein ya text badalkar <strong>Save Slide Changes</strong> dabayein.
          {" "}• Nayi saree add karne ke liye upar <strong>Add New Slide</strong> par click karein.
        </p>
      </div>

      {
    /* Slides List */
  }
      <div className="space-y-4">
        {slides.map((slide, index) => <div
    key={slide.id}
    className={`bg-white rounded-xl border p-4 shadow-xs transition-all flex flex-col md:flex-row gap-4 ${slide.isActive ? "border-stone-200" : "border-stone-200/70 opacity-70 bg-stone-50/70"}`}
  >
            {
    /* Preview Thumbnail */
  }
            <div className="relative w-full md:w-64 h-40 md:h-36 rounded-lg overflow-hidden bg-stone-900 shrink-0 border border-stone-200">
              <img
    src={resolveProductImage(slide.image)}
    alt={slide.headline}
    onError={handleImageError}
    className="w-full h-full object-cover"
    referrerPolicy="no-referrer"
  />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
              <div className="absolute top-2 left-2 flex items-center gap-1.5">
                <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-black/70 text-[#f2ce6e] border border-[#f2ce6e]/40">
                  Slide #{index + 1}
                </span>
                <span
    className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${slide.isActive ? "bg-emerald-600 text-white" : "bg-stone-600 text-stone-100"}`}
  >
                  {slide.isActive ? "Visible" : "Hidden"}
                </span>
              </div>
            </div>

            {
    /* Slide Copy & Link */
  }
            <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900 leading-snug">
                  {slide.headline}
                </h3>
                {slide.subheadline && <p className="text-xs text-[#881930] italic font-medium line-clamp-2">
                    {slide.subheadline}
                  </p>}
                <div className="flex flex-wrap items-center gap-2 pt-1.5 text-[11px] text-stone-500">
                  <span className="bg-stone-100 px-2 py-0.5 rounded font-medium text-stone-700">
                    Button: {slide.ctaText || "Explore Collection"}
                  </span>
                  <span className="font-mono text-stone-500 truncate max-w-xs">
                    Link: {slide.ctaLink || "/products"}
                  </span>
                </div>
              </div>

              {
    /* Actions Bar */
  }
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100">
                <div className="flex items-center gap-1.5">
                  <button
    type="button"
    onClick={() => handleMove(slide.id, "up")}
    disabled={index === 0}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
    title="Move Up"
  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
    type="button"
    onClick={() => handleMove(slide.id, "down")}
    disabled={index === slides.length - 1}
    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
    title="Move Down"
  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
    type="button"
    onClick={() => handleToggleActive(slide)}
    className={`min-h-[40px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${slide.isActive ? "border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100" : "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"}`}
  >
                    {slide.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{slide.isActive ? "Hide" : "Show"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
    type="button"
    onClick={() => handleOpenEdit(slide)}
    className="min-h-[40px] px-3 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
    type="button"
    onClick={() => handleDelete(slide)}
    className="min-h-[40px] px-3 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>)}
      </div>

      {
    /* Add / Edit Slide Modal */
  }
      <Modal
    isOpen={isModalOpen}
    onClose={() => setIsModalOpen(false)}
    title={editingSlide ? "Edit Hero Saree Slide" : "Add New Saree to Hero Slideshow"}
    maxWidth="lg"
  >
        <form onSubmit={handleSubmit} className="space-y-5">
          {
    /* Quick Catalog Picker */
  }
          {products.length > 0 && <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2">
              <label className="block text-xs font-bold text-amber-950 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#881930]" />
                <span>Quick Pick: Select Saree from Your Catalog (Optional)</span>
              </label>
              <select
    value={selectedCatalogProductId}
    onChange={(e) => handleSelectCatalogProduct(e.target.value)}
    className="w-full px-3 py-2.5 text-xs bg-white border border-amber-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#881930]"
  >
                <option value="">-- Choose an existing Saree to autofill slide --</option>
                {products.map((p) => <option key={p.id} value={p.id}>
                    {p.name} ({p.fabric} - ₹{p.price.toLocaleString("en-IN")})
                  </option>)}
              </select>
            </div>}

          {
    /* Live Banner Preview */
  }
          <div className="relative h-44 sm:h-52 rounded-xl overflow-hidden bg-stone-900 border border-stone-300">
            {form.image ? <img
    src={resolveProductImage(form.image)}
    alt="Slide preview"
    onError={handleImageError}
    className="w-full h-full object-cover"
    referrerPolicy="no-referrer"
  /> : <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                No saree image selected yet
              </div>}
            <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-stone-950/45 to-transparent" />
            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-center max-w-md space-y-1.5">
              <p className="font-serif text-base sm:text-xl font-bold text-white leading-tight line-clamp-2">
                {form.headline || "Slide Headline Preview"}
              </p>
              <p className="font-serif text-xs sm:text-sm text-[#f2ce6e] italic line-clamp-2">
                {form.subheadline || "Slide subtitle appears here in royal gold."}
              </p>
              <span className="inline-block w-fit mt-1 px-3 py-1 bg-[#881930] text-white text-[11px] font-bold rounded-md border border-[#f2ce6e]/40">
                {form.ctaText || "Explore Collection"} →
              </span>
            </div>
          </div>

          {
    /* Image Upload & URL Controls */
  }
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Saree Slide Image *
            </label>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <label className="flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-[#881930] hover:bg-[#6b1426] text-white text-xs font-semibold rounded-lg cursor-pointer transition-colors shrink-0">
                <Upload className="w-4 h-4" />
                <span>Upload Photo from Device</span>
                <input
    type="file"
    accept="image/*"
    onChange={handleFileUpload}
    className="hidden"
  />
              </label>

              <div className="flex-1 flex gap-2">
                <input
    type="text"
    value={imageUrlInput}
    onChange={(e) => setImageUrlInput(e.target.value)}
    placeholder="Or paste saree image URL (https://...)"
    className="flex-1 px-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
                <button
    type="button"
    onClick={handleApplyImageUrl}
    className="px-3 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 flex items-center gap-1 cursor-pointer shrink-0"
  >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Use URL</span>
                </button>
              </div>
            </div>

            {
    /* Preset Image Chips */
  }
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {PRESET_SLIDE_IMAGES.map((preset) => <button
    key={preset.label}
    type="button"
    onClick={() => setForm((prev) => ({ ...prev, image: preset.url }))}
    className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-medium cursor-pointer transition-all ${form.image === preset.url ? "border-[#881930] bg-rose-50 text-[#881930] font-semibold" : "border-stone-200 bg-white text-stone-600 hover:border-stone-300"}`}
  >
                  <img
    src={preset.url}
    alt={preset.label}
    className="w-5 h-5 rounded object-cover"
  />
                  <span>{preset.label}</span>
                </button>)}
            </div>
          </div>

          <Input
    label="Slide Headline"
    required
    value={form.headline}
    onChange={(e) => setForm({ ...form, headline: e.target.value })}
    placeholder="e.g. Pure Champa Kosa Silk Sarees with Zari Pallu"
  />

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
              Subheadline (Gold Italic Description)
            </label>
            <textarea
    rows={2}
    value={form.subheadline}
    onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
    placeholder="e.g. Authentic handloom weave handcrafted by master artisans of Champa."
    className="w-full px-3.5 py-2.5 text-sm border border-stone-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
    label="Button Text"
    value={form.ctaText}
    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
    placeholder="Explore Collection"
  />
            <Input
    label="Button Link Path"
    value={form.ctaLink}
    onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
    placeholder="/products or /products?category=banarasi-silk"
  />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
    type="checkbox"
    checked={form.isActive}
    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
    className="w-4 h-4 accent-[#881930] rounded"
  />
            <span className="text-xs font-semibold text-stone-800">
              Show this slide immediately on Homepage
            </span>
          </label>

          <div className="pt-4 border-t flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingSlide ? "Save Slide Changes" : "Add Slide to Homepage"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>;
};
export default HeroSlidesManagement;
