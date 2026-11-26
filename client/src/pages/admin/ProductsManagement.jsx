import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  AlertTriangle,
  Upload,
  Image as ImageIcon,
  X,
  SlidersHorizontal,
  Sparkles,
  ExternalLink
} from "lucide-react";
import { productService } from "../../services/productService";
import { uploadService } from "../../services/uploadService";
import { resolveProductImage, handleImageError } from "../../utils/image";
import { formatINR } from "../../utils/currency";
import { Button } from "../../components/common/Button";
import { Input } from "../../components/common/Input";
import { Modal } from "../../components/common/Modal";
import { Loader } from "../../components/common/Loader";
import toast from "react-hot-toast";
import heroBridalImg from "../../assets/images/hero_banarasi_bridal_1791698980254.jpg";
import kanjivaramImg from "../../assets/images/saree_kanjivaram_gold_1791698990300.jpg";
import chanderiImg from "../../assets/images/saree_chanderi_pastel_1791699001746.jpg";
import banarasiBlueImg from "../../assets/images/saree_banarasi_blue_1791699014715.jpg";
const PRESET_IMAGES = [
  { name: "Champa Champagne Kosa", url: "/images/saree_champa_royal_champagne.jpg" },
  { name: "Swarna Indigo Kosa", url: "/images/saree_swarna_ocher_indigo.jpg" },
  { name: "Kosa Kala Honey Gold", url: "/images/saree_kosa_kala_honey_gold.jpg" },
  { name: "Harita Emerald Kosa", url: "/images/saree_harita_emerald_kosa.jpg" },
  { name: "Golden Champa Kosa", url: "/images/saree_golden_champa_kosa.jpg" },
  { name: "Bridal Crimson Banarasi", url: heroBridalImg },
  { name: "Emerald Kanjivaram Gold", url: kanjivaramImg },
  { name: "Pastel Tissue Chanderi", url: chanderiImg },
  { name: "Royal Blue Georgette", url: banarasiBlueImg }
];
const SUGGESTED_SPEC_KEYS = [
  { key: "Weave", defaultVal: "Handloom Pitloom" },
  { key: "Zari", defaultVal: "Pure Tested Zari" },
  { key: "Origin", defaultVal: "Champa, Chhattisgarh" },
  { key: "Weight", defaultVal: "620 Grams" },
  { key: "Blouse", defaultVal: "Included (0.8m matching unstitched)" },
  { key: "Border", defaultVal: "Traditional Temple & Zari Border" },
  { key: "Pallu", defaultVal: "Handwoven Rich Zari Pallu" },
  { key: "Certification", defaultVal: "Silk Mark Certified Pure" }
];
const CATEGORY_OPTIONS = [
  { value: "banarasi-silk", label: "Banarasi Silk" },
  { value: "kanjivaram-silk", label: "Kanjivaram Silk" },
  { value: "chanderi-organza", label: "Chanderi & Organza" },
  { value: "georgette-chiffon", label: "Georgette & Chiffon" },
  { value: "bridal-heritage", label: "Bridal Heritage" },
  { value: "handloom-cotton", label: "Handloom Kosa, Tussar & Cotton" }
];
const FABRIC_OPTIONS = [
  "Handloom Kosa Silk",
  "Tussar Silk",
  "Kosa Tussar Silk",
  "Banarasi Silk",
  "Kanjivaram Silk",
  "Pure Silk",
  "Chanderi",
  "Georgette",
  "Chiffon",
  "Organza",
  "Cotton Silk"
];
const OCCASION_OPTIONS = [
  "Bridal & Wedding",
  "Festive",
  "Party Wear",
  "Traditional Pooja",
  "Formal",
  "Casual"
];
export const ProductsManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [saving, setSaving] = useState(false);
  const specsSectionRef = useRef(null);
  const [form, setForm] = useState({
    name: "",
    category: "",
    fabric: "",
    color: "",
    occasion: "",
    price: "",
    originalPrice: "",
    stock: "",
    sku: "",
    description: "",
    sareeLength: "",
    weavingTechnique: "",
    artisan: "",
    careInstructions: "",
    images: [],
    isFeatured: false,
    isBestSeller: false,
    blousePieceIncluded: false
  });
  const [specPairs, setSpecPairs] = useState([]);
  const loadProducts = () => {
    setLoading(true);
    productService.getProducts().then(setProducts).finally(() => setLoading(false));
  };
  useEffect(() => {
    loadProducts();
  }, []);
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setImageUrlInput("");
    setForm({
      name: "",
      category: "",
      fabric: "",
      color: "",
      occasion: "",
      price: "",
      originalPrice: "",
      stock: "",
      sku: "",
      description: "",
      sareeLength: "",
      weavingTechnique: "",
      artisan: "",
      careInstructions: "",
      images: [],
      isFeatured: false,
      isBestSeller: false,
      blousePieceIncluded: false
    });
    setSpecPairs([]);
    setIsModalOpen(true);
  };
  const handleOpenEditModal = (p, focusSpecs = false) => {
    setEditingProduct(p);
    setImageUrlInput("");
    setForm({
      name: p.name,
      category: p.category || "banarasi-silk",
      fabric: p.fabric || "Handloom Kosa Silk",
      color: p.color || "",
      occasion: p.occasion || "Festive",
      price: p.price,
      originalPrice: p.originalPrice,
      stock: p.stock,
      sku: p.sku,
      description: p.description || "",
      sareeLength: p.sareeLength || "5.5 meters saree + 0.8 meter blouse",
      weavingTechnique: p.weavingTechnique || p.specifications?.Weave || "",
      artisan: p.artisan || p.specifications?.Origin || "",
      careInstructions: p.careInstructions || "Dry clean only. Store in breathable muslin.",
      images: p.images && p.images.length > 0 ? [...p.images] : [heroBridalImg],
      isFeatured: Boolean(p.isFeatured),
      isBestSeller: Boolean(p.isBestSeller),
      blousePieceIncluded: p.blousePieceIncluded ?? true
    });
    const entries = Object.entries(p.specifications || {});
    setSpecPairs(
      entries.length > 0 ? entries.map(([key, value]) => ({ key, value: String(value ?? "") })) : [
        { key: "Weave", value: p.weavingTechnique || "Handloom" },
        { key: "Origin", value: p.artisan || "Champa, Chhattisgarh" },
        { key: "Blouse", value: p.blousePieceIncluded ? "Included (0.8m unstitched)" : "Not Included" }
      ]
    );
    setIsModalOpen(true);
    if (focusSpecs) {
      setTimeout(() => {
        specsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  };
  const handleSpecChange = (index, field, val) => {
    setSpecPairs((prev) => prev.map((item, idx) => idx === index ? { ...item, [field]: val } : item));
  };
  const handleAddSpecRow = (key = "", value = "") => {
    setSpecPairs((prev) => [...prev, { key, value }]);
  };
  const handleRemoveSpecRow = (index) => {
    setSpecPairs((prev) => prev.filter((_, idx) => idx !== index));
  };
  const handleAddSuggestedSpec = (suggested) => {
    const alreadyExists = specPairs.some(
      (s) => s.key.trim().toLowerCase() === suggested.key.toLowerCase()
    );
    if (alreadyExists) {
      toast.error(`"${suggested.key}" field is already in the specifications list`);
      return;
    }
    setSpecPairs((prev) => [...prev, { key: suggested.key, value: suggested.defaultVal }]);
  };
  const handleFileUpload = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    e.target.value = "";
    try {
      const saved = await uploadService.uploadSareeImage(file);
      setForm((prev) => ({
        ...prev,
        images: [...prev.images, saved.url]
      }));
      toast.success("Saree image uploaded successfully!");
    } catch (err) {
      toast.error(err?.message || "Image upload failed");
    }
  };
  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) {
      toast.error("Please enter a valid Image URL");
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, imageUrlInput.trim()]
    }));
    setImageUrlInput("");
    toast.success("Image URL attached!");
  };
  const handleRemoveImage = (indexToRemove) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove)
    }));
    toast.success("Image removed");
  };
  const handleSelectPreset = (presetUrl) => {
    if (form.images.includes(presetUrl)) {
      toast.error("Image already added");
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, presetUrl]
    }));
    toast.success("Catalog image selected!");
  };
  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to permanently delete "${name}" from the catalogue?`)) {
      await productService.deleteProduct(id);
      toast.success("Product deleted from database");
      loadProducts();
    }
  };
  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error("Please enter product name");
      return;
    }
    if (!form.category) {
      toast.error("Please select a saree category");
      return;
    }
    if (form.price === "" || Number(form.price) <= 0) {
      toast.error("Please enter a valid selling price");
      return;
    }
    if (form.stock === "" || Number(form.stock) < 0) {
      toast.error("Please enter stock quantity");
      return;
    }
    if (form.images.length === 0) {
      toast.error("Please upload at least one image for the saree");
      return;
    }
    const specificationsObj = {};
    for (const pair of specPairs) {
      const k = pair.key.trim();
      const v = pair.value.trim();
      if (k && v) {
        specificationsObj[k] = v;
      }
    }
    const numericPrice = Number(form.price);
    const numericOriginalPrice = form.originalPrice === "" ? numericPrice : Number(form.originalPrice);
    const numericStock = Number(form.stock);
    const payload = {
      ...form,
      name: form.name.trim(),
      price: numericPrice,
      originalPrice: numericOriginalPrice,
      stock: numericStock,
      specifications: specificationsObj
    };
    setSaving(true);
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        toast.success("Saree details & specifications updated!");
      } else {
        await productService.createProduct(payload);
        toast.success("New saree & specifications created in database!");
      }
      setIsModalOpen(false);
      setEditingProduct(null);
      setImageUrlInput("");
      setForm({
        name: "",
        category: "",
        fabric: "",
        color: "",
        occasion: "",
        price: "",
        originalPrice: "",
        stock: "",
        sku: "",
        description: "",
        sareeLength: "",
        weavingTechnique: "",
        artisan: "",
        careInstructions: "",
        images: [],
        isFeatured: false,
        isBestSeller: false,
        blousePieceIncluded: false
      });
      setSpecPairs([]);
      loadProducts();
    } catch (err) {
      toast.error(err?.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };
  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()) || p.fabric.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });
  return <div className="space-y-5 sm:space-y-6">
      {
    /* Header */
  }
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-xl sm:text-3xl font-bold text-stone-900">
            Saree Catalogue &amp; Specifications
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Add/edit saree photos, pricing, fabric, weaving origin, and custom specifications
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
    to="/admin/hero-slides"
    className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] bg-amber-50 border border-amber-300 text-[#6b1426] text-xs font-semibold rounded-lg hover:bg-amber-100 transition-colors"
  >
            <ImageIcon className="w-4 h-4" />
            <span>Hero Slides</span>
          </Link>
          <Button onClick={handleOpenAddModal} size="md" className="min-h-[42px]">
            <Plus className="w-4 h-4 mr-1.5" />
            Add Handloom Saree
          </Button>
        </div>
      </div>

      {
    /* Filters Strip */
  }
      <div className="flex flex-col sm:flex-row gap-3 bg-white p-3.5 sm:p-4 rounded-xl border border-stone-200 shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
    type="text"
    placeholder="Search by saree name, SKU, or fabric..."
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    className="w-full pl-9 pr-3 py-2 text-xs border border-stone-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
        </div>
        <select
    value={selectedCategory}
    onChange={(e) => setSelectedCategory(e.target.value)}
    className="px-3 py-2 text-xs border border-stone-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#881930]"
  >
          <option value="all">All Weaving Categories</option>
          {CATEGORY_OPTIONS.map((cat) => <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>)}
        </select>
      </div>

      {
    /* Products List */
  }
      {loading ? <Loader message="Loading saree inventory..." /> : <>
          {
    /* Mobile Cards View (< md) */
  }
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {filtered.map((product) => {
    const specCount = Object.keys(product.specifications || {}).length;
    return <div
      key={product.id}
      className="bg-white rounded-xl border border-stone-200 p-3.5 shadow-2xs space-y-3"
    >
                  <div className="flex items-start gap-3">
                    <div className="w-16 h-20 rounded-lg overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                      <img
      src={resolveProductImage(product.images?.[0])}
      alt={product.name}
      onError={handleImageError}
      referrerPolicy="no-referrer"
      className="w-full h-full object-cover object-top"
    />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-stone-900 line-clamp-2 leading-snug">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#a07817] font-semibold mt-0.5">
                        {product.fabric} · {product.color}
                      </p>
                      <div className="flex items-center flex-wrap gap-2 mt-1.5">
                        <span className="font-mono font-bold text-sm text-stone-900">
                          {formatINR(product.price)}
                        </span>
                        <span className="text-[11px] font-mono text-stone-500">
                          SKU: {product.sku}
                        </span>
                        <span
      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${product.stock <= 5 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}
    >
                          {product.stock} left
                        </span>
                      </div>
                    </div>
                  </div>

                  {
      /* Action bar with explicit Edit Specs button */
    }
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-stone-100">
                    <button
      type="button"
      onClick={() => handleOpenEditModal(product, true)}
      className="flex-1 min-h-[38px] px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 text-[#6b1426] border border-amber-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Edit Specs ({specCount})</span>
                    </button>
                    <button
      type="button"
      onClick={() => handleOpenEditModal(product, false)}
      className="min-h-[38px] px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
      type="button"
      onClick={() => handleDelete(product.id, product.name)}
      className="min-h-[38px] px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg text-xs flex items-center justify-center cursor-pointer"
      aria-label="Delete"
    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>;
  })}
          </div>

          {
    /* Desktop Table View (>= md) */
  }
          <div className="hidden md:block bg-white rounded-xl border border-stone-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 text-stone-500 uppercase tracking-wider font-semibold border-b border-stone-200">
                  <tr>
                    <th className="px-5 py-3">Saree / Photography</th>
                    <th className="px-5 py-3">Fabric &amp; Category</th>
                    <th className="px-5 py-3">Specifications</th>
                    <th className="px-5 py-3">Price</th>
                    <th className="px-5 py-3">Stock</th>
                    <th className="px-5 py-3 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-stone-700">
                  {filtered.map((product) => {
    const specEntries = Object.entries(product.specifications || {});
    return <tr key={product.id} className="hover:bg-stone-50/70 transition-colors">
                        {
      /* Image & Title */
    }
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-14 rounded-md overflow-hidden bg-stone-100 shrink-0 border border-stone-200">
                              <img
      src={resolveProductImage(product.images?.[0])}
      alt={product.name}
      onError={handleImageError}
      referrerPolicy="no-referrer"
      className="w-full h-full object-cover object-top"
    />
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-stone-900 max-w-xs truncate">
                                {product.name}
                              </p>
                              <span className="text-[11px] text-stone-500 block">
                                {product.color} · <span className="font-mono">{product.sku}</span>
                              </span>
                            </div>
                          </div>
                        </td>

                        {
      /* Fabric */
    }
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-stone-900">{product.fabric}</p>
                          <span className="text-[10px] text-[#a07817] font-semibold uppercase">
                            {product.category}
                          </span>
                        </td>

                        {
      /* Specifications Summary */
    }
                        <td className="px-5 py-3.5">
                          <div className="space-y-1 max-w-[210px]">
                            <button
      type="button"
      onClick={() => handleOpenEditModal(product, true)}
      className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 hover:bg-amber-100 text-[#6b1426] border border-amber-200 rounded text-[10px] font-bold transition-colors cursor-pointer"
    >
                              <SlidersHorizontal className="w-3 h-3" />
                              <span>Edit Specs ({specEntries.length})</span>
                            </button>
                            {specEntries.length > 0 && <p className="text-[10px] text-stone-500 truncate">
                                {specEntries.slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(" \xB7 ")}
                              </p>}
                          </div>
                        </td>

                        {
      /* Price */
    }
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-stone-900 font-mono">
                            {formatINR(product.price)}
                          </p>
                          {product.originalPrice > product.price && <p className="text-[10px] text-stone-400 line-through font-mono">
                              {formatINR(product.originalPrice)}
                            </p>}
                        </td>

                        {
      /* Stock */
    }
                        <td className="px-5 py-3.5">
                          {product.stock <= 5 ? <span className="inline-flex items-center gap-1 text-amber-700 font-mono font-bold">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              {product.stock}
                            </span> : <span className="text-emerald-700 font-mono font-bold">
                              {product.stock}
                            </span>}
                        </td>

                        {
      /* Actions */
    }
                        <td className="px-5 py-3.5 text-right whitespace-nowrap space-x-1.5">
                          <Link
      to={`/products/${product.slug}`}
      target="_blank"
      className="inline-flex p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded transition-colors"
      title="Preview on Storefront"
    >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                          <button
      type="button"
      onClick={() => handleOpenEditModal(product, false)}
      className="p-1.5 text-stone-600 hover:text-[#6b1426] hover:bg-stone-100 rounded transition-colors cursor-pointer"
      title="Edit Saree Details, Photos & Specifications"
    >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
      type="button"
      onClick={() => handleDelete(product.id, product.name)}
      className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
      title="Delete Saree"
    >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>;
  })}
                </tbody>
              </table>
            </div>
          </div>
        </>}

      {
    /* Add / Edit Saree Modal with Image Upload & Full Specifications Editor */
  }
      <Modal
    isOpen={isModalOpen}
    onClose={() => setIsModalOpen(false)}
    title={editingProduct ? "Edit Saree Details, Images & Specifications" : "Add New Handloom Saree (Admin)"}
    maxWidth="2xl"
  >
        <form onSubmit={handleSubmitForm} className="space-y-4 max-h-[82vh] overflow-y-auto pr-1">
          <Input
    label="Saree Title"
    required
    value={form.name}
    onChange={(e) => setForm({ ...form, name: e.target.value })}
    placeholder="e.g. Champa Royal Gold Kosa Silk Handloom Saree"
  />

          {
    /* ========================================================= */
  }
          {
    /* ADMIN IMAGE MANAGEMENT & UPLOAD SECTION                   */
  }
          {
    /* ========================================================= */
  }
          <div className="bg-stone-50 p-3.5 sm:p-4 rounded-xl border border-stone-200 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-[#6b1426] flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-[#881930]" />
                <span>Saree Photography</span>
              </label>
              <span className="text-[11px] text-stone-500">
                {form.images.length} Image(s) Attached
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  1. Upload from Computer / Phone
                </label>
                <label className="flex items-center justify-center gap-2 px-3 py-2 border-2 border-dashed border-stone-300 hover:border-[#881930] bg-white rounded-lg cursor-pointer text-xs font-medium text-stone-700 hover:text-[#881930] transition-colors">
                  <Upload className="w-4 h-4 text-[#881930]" />
                  <span>Choose Photo File</span>
                  <input
    type="file"
    accept="image/*"
    onChange={handleFileUpload}
    className="hidden"
  />
                </label>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-stone-600 mb-1">
                  2. Or Attach Image URL
                </label>
                <div className="flex gap-1.5">
                  <input
    type="text"
    placeholder="/images/... or https://..."
    value={imageUrlInput}
    onChange={(e) => setImageUrlInput(e.target.value)}
    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
                  <button
    type="button"
    onClick={handleAddImageUrl}
    className="px-3 py-1.5 bg-stone-800 text-white hover:bg-stone-900 rounded-md text-xs font-semibold shrink-0 cursor-pointer"
  >
                    Attach
                  </button>
                </div>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wider block mb-1.5">
                Quick Preset Handloom Photos:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_IMAGES.map((preset) => <button
    key={preset.name}
    type="button"
    onClick={() => handleSelectPreset(preset.url)}
    className="px-2 py-1 text-[11px] bg-white hover:bg-[#f5eedf] hover:text-[#6b1426] border border-stone-200 rounded-full text-stone-600 transition-colors cursor-pointer"
  >
                    + {preset.name}
                  </button>)}
              </div>
            </div>

            {form.images.length > 0 && <div className="pt-2 border-t border-stone-200">
                <div className="flex flex-wrap gap-2.5">
                  {form.images.map((imgUrl, index) => <div
    key={index}
    className="relative group w-16 h-20 sm:w-20 sm:h-24 rounded-lg overflow-hidden border border-stone-300 shadow-2xs bg-white"
  >
                      <img
    src={resolveProductImage(imgUrl)}
    alt={`Saree Preview ${index + 1}`}
    onError={handleImageError}
    referrerPolicy="no-referrer"
    className="w-full h-full object-cover object-top"
  />
                      {index === 0 && <span className="absolute top-1 left-1 bg-[#6b1426] text-white text-[9px] font-bold px-1 rounded shadow-xs">
                          Cover
                        </span>}
                      <button
    type="button"
    onClick={() => handleRemoveImage(index)}
    className="absolute top-1 right-1 w-5 h-5 bg-rose-600 text-white rounded-full flex items-center justify-center opacity-95 hover:bg-rose-700 cursor-pointer"
    title="Remove image"
  >
                        <X className="w-3 h-3" />
                      </button>
                    </div>)}
                </div>
              </div>}
          </div>

          {
    /* Core Attributes */
  }
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
    value={form.category}
    onChange={(e) => setForm({ ...form, category: e.target.value })}
    required
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#881930]"
  >
                <option value="">-- Select Category --</option>
                {CATEGORY_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Fabric Type
              </label>
              <select
    value={form.fabric}
    onChange={(e) => setForm({ ...form, fabric: e.target.value })}
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#881930]"
  >
                <option value="">-- Select Fabric --</option>
                {FABRIC_OPTIONS.map((fab) => <option key={fab} value={fab}>
                    {fab}
                  </option>)}
                {form.fabric && !FABRIC_OPTIONS.includes(form.fabric) && <option value={form.fabric}>{form.fabric}</option>}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                Occasion
              </label>
              <select
    value={form.occasion}
    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md bg-white focus:outline-none focus:ring-1 focus:ring-[#881930]"
  >
                <option value="">-- Select Occasion --</option>
                {OCCASION_OPTIONS.map((occ) => <option key={occ} value={occ}>
                    {occ}
                  </option>)}
                {form.occasion && !OCCASION_OPTIONS.includes(form.occasion) && <option value={form.occasion}>{form.occasion}</option>}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <Input
    label="Selling Price (INR)"
    type="number"
    required
    placeholder="e.g. 14999"
    value={form.price}
    onChange={(e) => setForm({ ...form, price: e.target.value === "" ? "" : Number(e.target.value) })}
  />
            <Input
    label="Original MRP (INR)"
    type="number"
    placeholder="e.g. 19999"
    value={form.originalPrice}
    onChange={(e) => setForm({
      ...form,
      originalPrice: e.target.value === "" ? "" : Number(e.target.value)
    })}
  />
            <Input
    label="Inventory Units"
    type="number"
    required
    placeholder="e.g. 10"
    value={form.stock}
    onChange={(e) => setForm({ ...form, stock: e.target.value === "" ? "" : Number(e.target.value) })}
  />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <Input
    label="SKU Code"
    value={form.sku}
    onChange={(e) => setForm({ ...form, sku: e.target.value })}
    placeholder="e.g. MD-KOSA-009"
  />
            <Input
    label="Color Tone"
    value={form.color}
    onChange={(e) => setForm({ ...form, color: e.target.value })}
    placeholder="e.g. Royal Emerald Green & Gold"
  />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
              Description &amp; Weaving Story
            </label>
            <textarea
    rows={2}
    value={form.description}
    onChange={(e) => setForm({ ...form, description: e.target.value })}
    className="w-full px-3 py-2 text-xs border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
          </div>

          {
    /* ========================================================= */
  }
          {
    /* SAREE SPECIFICATIONS & CRAFTSMANSHIP EDITOR               */
  }
          {
    /* ========================================================= */
  }
          <div
    ref={specsSectionRef}
    className="bg-amber-50/50 p-3.5 sm:p-4 rounded-xl border border-amber-200/80 space-y-3.5"
  >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-[#881930]" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#6b1426]">
                  Saree Specifications &amp; Craftsmanship
                </h4>
              </div>
              <span className="text-[11px] text-stone-600">
                Shown directly in Product Specifications table
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
    label="Saree Length &amp; Blouse Measure"
    value={form.sareeLength}
    onChange={(e) => setForm({ ...form, sareeLength: e.target.value })}
    placeholder="e.g. 5.5 meters saree + 0.8 meter blouse"
  />
              <Input
    label="Weaving Technique"
    value={form.weavingTechnique}
    onChange={(e) => setForm({ ...form, weavingTechnique: e.target.value })}
    placeholder="e.g. Handloom Champa Pitloom"
  />
              <Input
    label="Master Artisan / Loom"
    value={form.artisan}
    onChange={(e) => setForm({ ...form, artisan: e.target.value })}
    placeholder="e.g. Maheshram Dewangan Weaver Guild, Champa"
  />
              <Input
    label="Care Instructions"
    value={form.careInstructions}
    onChange={(e) => setForm({ ...form, careInstructions: e.target.value })}
    placeholder="e.g. Dry clean only. Wrap in muslin."
  />
            </div>

            {
    /* Dynamic Key-Value Specifications Rows */
  }
            <div className="pt-2 border-t border-amber-200/70 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-stone-800 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-[#a07817]" />
                  <span>Custom Specification Rows ({specPairs.length})</span>
                </span>
                <button
    type="button"
    onClick={() => handleAddSpecRow("", "")}
    className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#881930] hover:bg-[#6b1426] text-white text-[11px] font-bold rounded-md cursor-pointer transition-colors"
  >
                  <Plus className="w-3 h-3" />
                  <span>Add Spec Field</span>
                </button>
              </div>

              {
    /* Quick One-Click Spec Suggestions */
  }
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold text-stone-500 uppercase mr-1">
                  Quick add:
                </span>
                {SUGGESTED_SPEC_KEYS.map((sug) => <button
    key={sug.key}
    type="button"
    onClick={() => handleAddSuggestedSpec(sug)}
    className="px-2 py-0.5 text-[10px] font-medium bg-white hover:bg-[#f5eedf] text-stone-700 hover:text-[#6b1426] border border-amber-200 rounded-full cursor-pointer transition-colors"
  >
                    + {sug.key}
                  </button>)}
              </div>

              {
    /* Key / Value Inputs */
  }
              <div className="space-y-2">
                {specPairs.map((pair, idx) => <div key={idx} className="flex items-center gap-2">
                    <input
    type="text"
    value={pair.key}
    onChange={(e) => handleSpecChange(idx, "key", e.target.value)}
    placeholder="Spec Name (e.g. Zari)"
    className="w-1/3 min-w-[100px] px-2.5 py-1.5 text-xs font-semibold bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
                    <input
    type="text"
    value={pair.value}
    onChange={(e) => handleSpecChange(idx, "value", e.target.value)}
    placeholder="Value (e.g. Pure Tested Zari)"
    className="flex-1 min-w-0 px-2.5 py-1.5 text-xs bg-white border border-stone-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#881930]"
  />
                    <button
    type="button"
    onClick={() => handleRemoveSpecRow(idx)}
    className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors shrink-0 cursor-pointer"
    title="Remove specification row"
  >
                      <X className="w-4 h-4" />
                    </button>
                  </div>)}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 sm:gap-6 pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={form.isFeatured}
    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
    className="accent-[#881930]"
  />
              <span>Featured on Homepage</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={form.isBestSeller}
    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
    className="accent-[#881930]"
  />
              <span>Bestseller Tag</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
    type="checkbox"
    checked={form.blousePieceIncluded}
    onChange={(e) => setForm({ ...form, blousePieceIncluded: e.target.checked })}
    className="accent-[#881930]"
  />
              <span>Blouse Piece Included</span>
            </label>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t sticky bottom-0 bg-white pb-1">
            <Button
    type="button"
    variant="outline"
    onClick={() => setIsModalOpen(false)}
  >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingProduct ? "Save Saree & Specifications" : "Create Saree with Specs"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>;
};
