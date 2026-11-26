import fs from "fs";
import path from "path";
const DB_FILE = path.join(process.cwd(), "data", "database.json");
export class Database {
  products = [];
  categories = [];
  users = [];
  orders = [];
  coupons = [];
  reviews = [];
  heroSlides = [];
  notices = [];
  constructor() {
    this.init();
  }
  init() {
    try {
      if (fs.existsSync(DB_FILE)) {
        const data = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
        this.products = data.products || [];
        this.categories = data.categories || [];
        this.users = data.users || [];
        this.orders = data.orders || [];
        this.coupons = data.coupons || [];
        this.reviews = data.reviews || [];
        this.heroSlides = data.heroSlides || [];
        this.notices = data.notices || [];
        let needsSave = false;
        if (!this.users.some((u) => u.role === "admin") || !this.users.some(
          (u) => u.email.toLowerCase() === "santoshkumarkenwat2@gmail.com" && u.role === "admin"
        )) {
          this.seedUsers();
          needsSave = true;
        }
        if (this.reviews.length === 0) {
          this.seedReviews();
          needsSave = true;
        }
        if (this.heroSlides.length === 0) {
          this.seedHeroSlides();
          needsSave = true;
        }
        if (this.notices.length === 0) {
          this.seedNotices();
          needsSave = true;
        } else {
          this.notices = this.notices.map((n) => {
            if (n.image) return n;
            needsSave = true;
            return { ...n, image: this.resolveNoticeImage(n.type, n.title) };
          });
        }
        if (needsSave) {
          this.save();
        }
        return;
      }
    } catch (e) {
      console.warn("Could not read existing database.json, seeding new data.", e);
    }
    this.seed();
    this.seedReviews();
    this.seedUsers();
    this.seedHeroSlides();
    this.seedNotices();
    this.save();
  }
  seed() {
    this.categories = [
      {
        id: "cat-banarasi",
        name: "Banarasi Silk",
        slug: "banarasi-silk",
        description: "Centuries-old royal weaving from Varanasi with exquisite real zari motifs and timeless elegance.",
        image: "/src/assets/images/hero_banarasi_bridal_1791698980254.jpg",
        productCount: 14,
        tagline: "Imperial Majesty from Varanasi"
      },
      {
        id: "cat-kanjivaram",
        name: "Kanjivaram Silk",
        slug: "kanjivaram-silk",
        description: "Heirloom South Indian temple silks handwoven in Kanchipuram with pure mulberry threads.",
        image: "/src/assets/images/saree_kanjivaram_gold_1791698990300.jpg",
        productCount: 18,
        tagline: "Temple Zari & Heavy Brocade"
      },
      {
        id: "cat-chanderi",
        name: "Chanderi & Organza",
        slug: "chanderi-organza",
        description: "Feather-light sheer weaves from Madhya Pradesh adorned with golden buttis and pastel charm.",
        image: "/src/assets/images/saree_chanderi_pastel_1791699001746.jpg",
        productCount: 12,
        tagline: "Graceful Sheer Gossamer"
      },
      {
        id: "cat-georgette",
        name: "Georgette & Chiffon",
        slug: "georgette-chiffon",
        description: "Flowing contemporary drapes with delicate sequins, zari borders, and effortless pleats.",
        image: "/src/assets/images/saree_banarasi_blue_1791699014715.jpg",
        productCount: 16,
        tagline: "Modern Elegance in Motion"
      },
      {
        id: "cat-bridal",
        name: "Bridal Heritage",
        slug: "bridal-heritage",
        description: "Grand trousseau masterpieces featuring heavy hand zardosi, antique brocade, and vermillion hues.",
        image: "/src/assets/images/hero_banarasi_bridal_1791698980254.jpg",
        productCount: 9,
        tagline: "The Ultimate Wedding Legacy"
      },
      {
        id: "cat-cotton",
        name: "Handloom Cotton",
        slug: "handloom-cotton",
        description: "Breathable artisanal cottons, Jamdani, and linen weaves for mindful everyday royalty.",
        image: "/src/assets/images/saree_chanderi_pastel_1791699001746.jpg",
        productCount: 15,
        tagline: "Pure Comfort, Pure Craft"
      }
    ];
    this.products = [
      {
        id: "prod-1",
        name: "Shahi Dulhan Crimson Banarasi Katan Silk Saree",
        slug: "shahi-dulhan-crimson-banarasi-katan-silk-saree",
        price: 18499,
        originalPrice: 24999,
        discountPercent: 26,
        description: "A masterpiece from the master looms of Varanasi. Handcrafted in pure Katan silk with intricate antique gold zardosi border and floral jaal detailing across the body. Designed for bridal grace and regal celebrations.",
        category: "banarasi-silk",
        fabric: "Banarasi Silk",
        color: "Crimson Maroon & Gold",
        colorHex: "#6b1426",
        occasion: "Bridal & Wedding",
        stock: 8,
        sku: "SS-BAN-001",
        images: [
          "/src/assets/images/hero_banarasi_bridal_1791698980254.jpg",
          "/src/assets/images/saree_kanjivaram_gold_1791698990300.jpg"
        ],
        rating: 4.9,
        reviewsCount: 128,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: false,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Strictly dry clean only. Wrap in muslin cloth when storing.",
        specifications: {
          Weave: "Handloom Katan Weave",
          Zari: "Antique Gold Tested Zari",
          Origin: "Varanasi, Uttar Pradesh",
          Weight: "880 grams",
          Blouse: "Matching heavy woven brocade"
        },
        createdAt: "2026-09-01T10:00:00Z"
      },
      {
        id: "prod-2",
        name: "Mayil Emerald Kanchipuram Pure Mulberry Silk Saree",
        slug: "mayil-emerald-kanchipuram-pure-mulberry-silk-saree",
        price: 21999,
        originalPrice: 28999,
        discountPercent: 24,
        description: "Authentic Kanjivaram silk saree in rich deep emerald green with contrasting ruby red temple borders and opulent peacock (mayil) motifs handwoven using certified gold zari threads.",
        category: "kanjivaram-silk",
        fabric: "Kanjivaram Silk",
        color: "Emerald Green & Ruby Red",
        colorHex: "#0d5c3a",
        occasion: "Festive",
        stock: 5,
        sku: "SS-KAN-002",
        images: [
          "/src/assets/images/saree_kanjivaram_gold_1791698990300.jpg",
          "/src/assets/images/hero_banarasi_bridal_1791698980254.jpg"
        ],
        rating: 5,
        reviewsCount: 94,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean only. Avoid spraying perfumes directly on zari.",
        specifications: {
          Weave: "Korvai 3-ply Silk Weave",
          Zari: "Certified Pure Silk Mark & Heavy Zari",
          Origin: "Kanchipuram, Tamil Nadu",
          Weight: "920 grams",
          Blouse: "Ruby red with temple border"
        },
        createdAt: "2026-09-12T10:00:00Z"
      },
      {
        id: "prod-3",
        name: "Gulabi Meera Pastel Tissue Chanderi Saree",
        slug: "gulabi-meera-pastel-tissue-chanderi-saree",
        price: 7499,
        originalPrice: 9999,
        discountPercent: 25,
        description: "Whisper-light Chanderi tissue silk saree in ethereal blush rose pink. Featuring miniature gold ashrafi bootis scattered throughout with a soft scalloped zari border.",
        category: "chanderi-organza",
        fabric: "Chanderi",
        color: "Blush Rose Pink",
        colorHex: "#d89ba6",
        occasion: "Party Wear",
        stock: 14,
        sku: "SS-CHA-003",
        images: [
          "/src/assets/images/saree_chanderi_pastel_1791699001746.jpg",
          "/src/assets/images/saree_banarasi_blue_1791699014715.jpg"
        ],
        rating: 4.8,
        reviewsCount: 67,
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean recommended. Gentle hand steam ironing.",
        specifications: {
          Weave: "Fine Handwoven Chanderi Pattu",
          Zari: "Light Gold Muted Sheen",
          Origin: "Chanderi, Madhya Pradesh",
          Weight: "450 grams",
          Blouse: "Tonal silk with booti work"
        },
        createdAt: "2026-09-20T10:00:00Z"
      },
      {
        id: "prod-4",
        name: "Neelambari Royal Blue Banarasi Georgette Jaal Saree",
        slug: "neelambari-royal-blue-banarasi-georgette-jaal-saree",
        price: 13999,
        originalPrice: 17999,
        discountPercent: 22,
        description: "Drape in royal luxury with this midnight navy blue pure Banarasi georgette saree. Adorned with intricate antique silver floral jaal weaving and scalloped pallu borders.",
        category: "georgette-chiffon",
        fabric: "Georgette",
        color: "Royal Navy Blue & Silver",
        colorHex: "#14234b",
        occasion: "Party Wear",
        stock: 11,
        sku: "SS-GEO-004",
        images: [
          "/src/assets/images/saree_banarasi_blue_1791699014715.jpg",
          "/src/assets/images/hero_banarasi_bridal_1791698980254.jpg"
        ],
        rating: 4.9,
        reviewsCount: 82,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: false,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean only.",
        specifications: {
          Weave: "Banarasi Khaddi Georgette",
          Zari: "Antique Silver Rupa Zari",
          Origin: "Varanasi, Uttar Pradesh",
          Weight: "620 grams",
          Blouse: "Navy brocade with matching border"
        },
        createdAt: "2026-09-25T10:00:00Z"
      },
      {
        id: "prod-9",
        name: "Champa Heritage Pure Kosa Tussar Silk Saree",
        slug: "champa-heritage-pure-kosa-tussar-silk-saree",
        price: 11499,
        originalPrice: 14999,
        discountPercent: 23,
        description: "Authentic wild handspun Kosa Tussar silk woven on traditional pit looms in Champa, Chhattisgarh.",
        category: "bridal-heritage",
        fabric: "Tussar Silk",
        color: "Antique Gold & Beige",
        colorHex: "#D4AF37",
        occasion: "Festive",
        stock: 9,
        sku: "SS-KOSA-009",
        images: [
          "/images/saree_kanjivaram_gold_1791698990300.jpg",
          "/images/saree_chanderi_pastel_1791699001746.jpg"
        ],
        rating: 4.9,
        reviewsCount: 64,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean only.",
        weavingTechnique: "Champa Handspun Kosa",
        artisan: "Maheshram Dewangan Master Guild, Champa (C.G.)",
        specifications: {
          Weave: "Handspun Wild Kosa Tussar Weave",
          Origin: "Champa, Chhattisgarh",
          Zari: "Tested Temple Zari Border",
          Weight: "540 grams",
          Blouse: "Natural gold Kosa unstitched blouse piece"
        },
        createdAt: "2026-10-15T10:00:00Z"
      },
      {
        id: "prod-10",
        name: "Mahanadi Plum Ghicha Tussar Handloom Saree",
        slug: "mahanadi-plum-ghicha-tussar-handloom-saree",
        price: 8999,
        originalPrice: 11999,
        discountPercent: 25,
        description: "Earthy textured Ghicha Tussar silk saree in deep plum-violet with contrasting subtle zari stripes along the pallu.",
        category: "handloom-cotton",
        fabric: "Tussar Silk",
        color: "Royal Plum & Purple",
        colorHex: "#7E22CE",
        occasion: "Casual",
        stock: 12,
        sku: "SS-TUS-010",
        images: [
          "/images/saree_chanderi_pastel_1791699001746.jpg",
          "/images/saree_banarasi_blue_1791699014715.jpg"
        ],
        rating: 4.8,
        reviewsCount: 41,
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean recommended.",
        weavingTechnique: "Ghicha Tussar Handloom",
        artisan: "Champa Kosa Weavers Collective, Chhattisgarh",
        specifications: {
          Weave: "Pure Ghicha Tussar Handloom",
          Origin: "Champa, Chhattisgarh",
          Zari: "Subtle Handwoven Border",
          Weight: "490 grams",
          Blouse: "Matching plum Ghicha Tussar blouse piece"
        },
        createdAt: "2026-10-20T10:00:00Z"
      },
      {
        id: "prod-11",
        name: "Champa Royal Champagne Handloom Kosa Silk Saree",
        slug: "champa-royal-champagne-handloom-kosa-silk-saree",
        price: 14499,
        originalPrice: 18999,
        discountPercent: 24,
        description: "Pure Champa pitloom Kosa silk saree in regal champagne gold adorned with handwoven crimson-burgundy temple zari borders and delicate geometric pallu artistry.",
        category: "bridal-heritage",
        fabric: "Handloom Kosa Silk",
        color: "Champagne Gold & Crimson",
        colorHex: "#D4AF37",
        occasion: "Wedding",
        stock: 10,
        sku: "MD-KOSA-011",
        images: ["/images/saree_champa_royal_champagne.jpg", "/images/saree_golden_champa_kosa.jpg"],
        rating: 4.9,
        reviewsCount: 118,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean only. Store wrapped in breathable cotton muslin.",
        weavingTechnique: "Champa Pitloom Kosa",
        artisan: "Maheshram Dewangan Master Guild, Champa (C.G.)",
        specifications: {
          Weave: "Champa Pitloom Kosa",
          Zari: "Tested Temple Zari Border",
          Origin: "Champa, Chhattisgarh",
          Weight: "540 grams",
          Blouse: "Matching champagne gold Kosa unstitched blouse piece"
        },
        createdAt: "2026-11-01T10:00:00Z"
      },
      {
        id: "prod-12",
        name: "Swarna Ocher & Indigo Handloom Tussar Silk Saree",
        slug: "swarna-ocher-indigo-handloom-tussar-silk-saree",
        price: 12999,
        originalPrice: 16999,
        discountPercent: 24,
        description: "Vibrant golden ochre handloom Tussar silk saree framed with contrast midnight indigo temple borders and hand-knotted tassels along the pallu.",
        category: "kanjivaram-silk",
        fabric: "Tussar Silk",
        color: "Mustard Gold & Indigo Blue",
        colorHex: "#C59B27",
        occasion: "Festive",
        stock: 11,
        sku: "MD-TUS-012",
        images: ["/images/saree_swarna_ocher_indigo.jpg", "/images/saree_golden_champa_kosa.jpg"],
        rating: 5,
        reviewsCount: 86,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean only.",
        weavingTechnique: "Handloom Tussar Temple Weave",
        artisan: "Maheshram Dewangan & Bros. Looms, Champa (C.G.)",
        specifications: {
          Weave: "Handloom Tussar Temple Weave",
          Zari: "Indigo & Antique Gold Temple Border",
          Origin: "Champa, Chhattisgarh",
          Weight: "520 grams",
          Blouse: "Contrast indigo Tussar unstitched blouse"
        },
        createdAt: "2026-11-03T10:00:00Z"
      },
      {
        id: "prod-13",
        name: "Kosa Kala Honey Gold Handloom Silk Saree & Dupatta Set",
        slug: "kosa-kala-honey-gold-handloom-silk-saree",
        price: 11499,
        originalPrice: 14999,
        discountPercent: 23,
        description: "Luminous honey-gold Ghicha Kosa silk saree featuring a hand-painted forest motif crimson-maroon pallu and coordinated handwoven dupatta styling.",
        category: "handloom-cotton",
        fabric: "Kosa Tussar Silk",
        color: "Honey Gold & Crimson Maroon",
        colorHex: "#C88A2B",
        occasion: "Festive",
        stock: 8,
        sku: "MD-KOSA-013",
        images: ["/images/saree_kosa_kala_honey_gold.jpg", "/images/shawl_vanya_herringbone_tussar.jpg"],
        rating: 4.8,
        reviewsCount: 72,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean only.",
        weavingTechnique: "Ghicha Kosa & Hand-Painted Pallu",
        artisan: "Champa Heritage Ghicha Weavers, Chhattisgarh",
        specifications: {
          Weave: "Ghicha Kosa & Hand-Painted Pallu",
          Zari: "Dual-tone Crimson Temple Pallu",
          Origin: "Champa, Chhattisgarh",
          Weight: "510 grams",
          Blouse: "Honey gold Kosa unstitched blouse & coordinated dupatta border"
        },
        createdAt: "2026-11-05T10:00:00Z"
      },
      {
        id: "prod-14",
        name: "Harita Emerald Handloom Kosa Jacquard Silk Saree",
        slug: "harita-emerald-handloom-kosa-jacquard-silk-saree",
        price: 13999,
        originalPrice: 17999,
        discountPercent: 22,
        description: "Rich emerald green handloom Kosa silk woven with luminous golden jacquard checks, delicate booti motifs, and a contrasting natural unbleached gold pallu.",
        category: "chanderi-organza",
        fabric: "Handloom Kosa Silk",
        color: "Emerald Green & Gold",
        colorHex: "#0D5C3A",
        occasion: "Party Wear",
        stock: 9,
        sku: "MD-KOSA-014",
        images: ["/images/saree_harita_emerald_kosa.jpg", "/images/saree_champa_royal_champagne.jpg"],
        rating: 4.9,
        reviewsCount: 57,
        isFeatured: true,
        isBestSeller: false,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 0.8 meter unstitched blouse piece",
        careInstructions: "Dry clean recommended.",
        weavingTechnique: "Jacquard Booti Kosa Loom",
        artisan: "Maheshram Dewangan & Bros., Champa (C.G.)",
        specifications: {
          Weave: "Jacquard Booti Kosa Loom",
          Zari: "Pure Golden Checks & Zari Pallu",
          Origin: "Champa, Chhattisgarh",
          Weight: "560 grams",
          Blouse: "Emerald green Kosa unstitched dress material & blouse"
        },
        createdAt: "2026-11-07T10:00:00Z"
      },
      {
        id: "prod-15",
        name: "Rajkanya Maroon Handloom Kosa Silk Saree & Salwar Suit Set",
        slug: "rajkanya-maroon-handloom-kosa-silk-set",
        price: 15999,
        originalPrice: 19999,
        discountPercent: 20,
        description: "Regal deep maroon Champa Kosa silk ensemble crafted with intricate antique zari neckline detailing paired with a handwoven champagne gold Kosa dupatta.",
        category: "bridal-heritage",
        fabric: "Handloom Kosa Silk",
        color: "Deep Maroon & Champagne Gold",
        colorHex: "#6B1426",
        occasion: "Wedding",
        stock: 7,
        sku: "MD-KOSA-015",
        images: ["/images/suit_rajkanya_maroon_kosa.jpg", "/images/saree_champa_royal_champagne.jpg"],
        rating: 4.9,
        reviewsCount: 91,
        isFeatured: true,
        isBestSeller: true,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + coordinated unstitched salwar suit & dupatta set",
        careInstructions: "Dry clean only.",
        weavingTechnique: "Handloom Kosa & Zari Pallu",
        artisan: "Maheshram Dewangan Master Guild, Champa (C.G.)",
        specifications: {
          Weave: "Handloom Kosa & Zari Pallu",
          Zari: "Resham & Antique Zari Border",
          Origin: "Champa, Chhattisgarh",
          Weight: "590 grams",
          Ensemble: "Maroon Kosa Salwar Suit & Handwoven Champagne Dupatta Set"
        },
        createdAt: "2026-11-09T10:00:00Z"
      },
      {
        id: "prod-16",
        name: "Vanya Herringbone Handloom Tussar Kosa Shawl & Running Fabric Saree",
        slug: "vanya-herringbone-handloom-tussar-kosa-shawl",
        price: 9499,
        originalPrice: 12499,
        discountPercent: 24,
        description: "2-ply herringbone handwoven wild Tussar Kosa silk weave in warm earthy copper brown with hand-knotted tassel fringe, available as drape, shawl, and Kosa running fabric.",
        category: "handloom-cotton",
        fabric: "Tussar Silk",
        color: "Warm Earthy Copper & Gold",
        colorHex: "#8C4A27",
        occasion: "Casual",
        stock: 14,
        sku: "MD-TUS-016",
        images: ["/images/shawl_vanya_herringbone_tussar.jpg", "/images/saree_golden_champa_kosa.jpg"],
        rating: 4.9,
        reviewsCount: 43,
        isFeatured: false,
        isBestSeller: false,
        isNewArrival: true,
        blousePieceIncluded: true,
        sareeLength: "5.5 meters saree + 2.5 meter matching Kosa shawl/running fabric trim",
        careInstructions: "Dry clean or gentle cold wash.",
        weavingTechnique: "2-Ply Herringbone Tussar Loom",
        artisan: "Champa Pitloom Tussar Guild, Chhattisgarh",
        specifications: {
          Weave: "2-Ply Herringbone Tussar Loom",
          Origin: "Champa, Chhattisgarh",
          Material: "100% Pure Kosa Running Fabric & Shawl Weave",
          Finish: "Hand-knotted Tassel Fringe",
          Weight: "440 grams"
        },
        createdAt: "2026-11-11T10:00:00Z"
      }
    ];
    this.coupons = [
      {
        id: "c-1",
        code: "ROYAL15",
        description: "15% instant discount on orders above \u20B94,999 (Max \u20B91,500)",
        discountPercent: 15,
        minOrderValue: 4999,
        maxDiscount: 1500,
        expiryDate: "2026-12-31",
        isActive: true
      },
      {
        id: "c-2",
        code: "FIRST10",
        description: "Welcome special: 10% off on your maiden ethnic order",
        discountPercent: 10,
        minOrderValue: 2e3,
        maxDiscount: 1e3,
        expiryDate: "2026-12-31",
        isActive: true
      },
      {
        id: "c-3",
        code: "FESTIVE500",
        description: "Flat \u20B9500 discount on orders above \u20B93,000",
        discountAmount: 500,
        minOrderValue: 3e3,
        expiryDate: "2026-12-31",
        isActive: true
      }
    ];
    this.users = [
      {
        id: "usr-customer-1",
        name: "Priyanka Sharma",
        email: "priyanka@sareesansar.com",
        password: "Customer@2026",
        phone: "9876543210",
        role: "customer",
        createdAt: "2026-08-15T09:00:00Z",
        addresses: [
          {
            id: "addr-1",
            fullName: "Priyanka Sharma",
            phone: "9876543210",
            pincode: "110001",
            state: "Delhi",
            city: "New Delhi",
            locality: "Connaught Place",
            addressLine: "Flat 402, Regalia Heights, Barakhamba Road",
            landmark: "Near Metro Gate 3",
            isDefault: true,
            type: "HOME"
          }
        ]
      },
      {
        id: "usr-admin-owner",
        name: "Santosh Kumar Kenwat (Store Owner)",
        email: "santoshkumarkenwat2@gmail.com",
        password: "Admin@2026",
        phone: "9425505875",
        role: "admin",
        createdAt: "2026-01-01T00:00:00Z",
        addresses: []
      },
      {
        id: "usr-admin-1",
        name: "Ananya Singhania (Store Manager)",
        email: "admin@sareesansar.com",
        password: "Admin@2026",
        phone: "9811122233",
        role: "admin",
        createdAt: "2026-01-01T00:00:00Z",
        addresses: []
      }
    ];
    this.orders = [
      {
        id: "ord-1042",
        orderNumber: "SS-ORD-9281",
        userId: "usr-customer-1",
        userEmail: "priyanka@sareesansar.com",
        userName: "Priyanka Sharma",
        items: [
          {
            id: "ci-1",
            productId: "prod-1",
            product: this.products[0],
            quantity: 1
          }
        ],
        subtotal: 18499,
        discount: 0,
        shippingFee: 0,
        tax: 0,
        totalAmount: 18499,
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        razorpayPaymentId: "pay_K7q8mN2vP4z1L9",
        razorpayOrderId: "order_M8n2kL90pQ7vX2",
        orderStatus: "SHIPPED",
        shippingAddress: this.users[0].addresses[0],
        trackingNumber: "DEL-IND-8821092",
        courierPartner: "BlueDart Air Express",
        estimatedDelivery: "2026-10-14",
        timeline: [
          {
            status: "PLACED",
            title: "Order Placed",
            description: "Payment verified via Razorpay Checkout.",
            timestamp: "2026-10-08 14:30",
            completed: true
          },
          {
            status: "CONFIRMED",
            title: "Order Confirmed",
            description: "Quality inspection passed by master weaver.",
            timestamp: "2026-10-09 10:15",
            completed: true
          },
          {
            status: "PACKED",
            title: "Safely Packaged",
            description: "Wrapped in royal muslin box with Silk Mark card.",
            timestamp: "2026-10-09 16:40",
            completed: true
          },
          {
            status: "SHIPPED",
            title: "Dispatched via BlueDart",
            description: "Waybill #DEL-IND-8821092 in transit to Delhi hub.",
            timestamp: "2026-10-10 09:20",
            completed: true
          },
          {
            status: "OUT_FOR_DELIVERY",
            title: "Out for Delivery",
            description: "Courier agent will deliver with OTP confirmation.",
            timestamp: "Pending",
            completed: false
          },
          {
            status: "DELIVERED",
            title: "Delivered",
            description: "Handed over to customer.",
            timestamp: "Pending",
            completed: false
          }
        ],
        createdAt: "2026-10-08T14:30:00Z"
      }
    ];
  }
  seedReviews() {
    this.reviews = [
      {
        id: "rev-1",
        sareeId: "prod-1",
        userId: "usr-customer-1",
        userName: "Radhika Kulkarni",
        userEmail: "radhika.k@gmail.com",
        rating: 5,
        title: "Heirloom Masterpiece for My Wedding Trousseau!",
        comment: "Wore this Shahi Dulhan Banarasi saree for my royal reception in Varanasi. The pure Mulberry Katan silk is surprisingly light yet majestic, and the antique gold zardosi border glowed gracefully under the lights. Worth every rupee!",
        verifiedPurchase: true,
        helpfulVotes: 14,
        images: ["/src/assets/images/hero_banarasi_bridal_1791698980254.jpg"],
        createdAt: "2026-09-25T11:20:00Z"
      },
      {
        id: "rev-2",
        sareeId: "prod-1",
        userId: "usr-2",
        userName: "Meenakshi Sundaram",
        userEmail: "meenakshi.s@gmail.com",
        rating: 5,
        title: "Authentic Silk Mark Verified Pure Zari",
        comment: "Tested the silk threads and tested zari authenticity. The feel of handloom weave cannot be matched by powerlooms. Delivered in signature wooden luxury keepsake box with Silk Mark tag attached.",
        verifiedPurchase: true,
        helpfulVotes: 9,
        images: [],
        createdAt: "2026-10-02T16:45:00Z"
      },
      {
        id: "rev-3",
        sareeId: "prod-2",
        userId: "usr-3",
        userName: "Deepa Krishnan",
        userEmail: "deepa.k@yahoo.com",
        rating: 5,
        title: "Temple Korvai Border Perfection",
        comment: "The emerald green and ruby red temple contrast is breathtaking. The peacock (mayil) bootis are so sharp. Perfect for our family Karthigai Deepam pooja.",
        verifiedPurchase: true,
        helpfulVotes: 11,
        images: ["/src/assets/images/saree_kanjivaram_gold_1791698990300.jpg"],
        createdAt: "2026-09-28T09:15:00Z"
      },
      {
        id: "rev-4",
        sareeId: "prod-3",
        userId: "usr-4",
        userName: "Ananya Roy",
        userEmail: "ananya.roy@outlook.com",
        rating: 5,
        title: "Ethereal Blush Pink Chanderi",
        comment: "Feather-light drape! I was able to carry it for 8 hours without feeling any weight. The golden ashrafi bootis look so delicate and classy.",
        verifiedPurchase: true,
        helpfulVotes: 7,
        images: ["/src/assets/images/saree_chanderi_pastel_1791699001746.jpg"],
        createdAt: "2026-10-05T14:10:00Z"
      }
    ];
  }
  seedUsers() {
    const defaultUsers = [
      {
        id: "usr-customer-1",
        name: "Priyanka Sharma",
        email: "priyanka@sareesansar.com",
        password: "Customer@2026",
        phone: "9876543210",
        role: "customer",
        createdAt: "2026-08-15T09:00:00Z",
        addresses: [
          {
            id: "addr-1",
            fullName: "Priyanka Sharma",
            phone: "9876543210",
            pincode: "110001",
            state: "Delhi",
            city: "New Delhi",
            locality: "Connaught Place",
            addressLine: "Flat 402, Regalia Heights, Barakhamba Road",
            landmark: "Near Metro Gate 3",
            isDefault: true,
            type: "HOME"
          }
        ]
      },
      {
        id: "usr-admin-owner",
        name: "Santosh Kumar Kenwat (Store Owner)",
        email: "santoshkumarkenwat2@gmail.com",
        password: "Admin@2026",
        phone: "9425505875",
        role: "admin",
        createdAt: "2026-01-01T00:00:00Z",
        addresses: []
      },
      {
        id: "usr-admin-1",
        name: "Ananya Singhania (Store Manager)",
        email: "admin@sareesansar.com",
        password: "Admin@2026",
        phone: "9811122233",
        role: "admin",
        createdAt: "2026-01-01T00:00:00Z",
        addresses: []
      }
    ];
    for (const defUser of defaultUsers) {
      const existing = this.users.find(
        (u) => u.email.toLowerCase() === defUser.email.toLowerCase()
      );
      if (!existing) {
        this.users.push(defUser);
      } else if (defUser.role === "admin" && existing.role !== "admin") {
        existing.role = "admin";
      }
    }
  }
  seedHeroSlides() {
    this.heroSlides = [
      {
        id: "banarasi-palace",
        image: "/src/assets/images/hero_saree_royal_palace_1792385155671.jpg",
        headline: "Handcrafted Sarees of Timeless Elegance, Woven by Master Artisans.",
        subheadline: "Centuries of Banarasi weaving heritage and the royal splendor of pure Katan silk in every thread.",
        ctaText: "Explore Collection",
        ctaLink: "/products",
        isActive: true,
        order: 0
      },
      {
        id: "kanjivaram-temple",
        image: "/src/assets/images/saree_kanjivaram_gold_1791698990300.jpg",
        headline: "Sacred Temple Silks & Heavy Brocades for Life\u2019s Grandest Moments.",
        subheadline: "Authentic Kanchipuram silk featuring intricate temple borders and pure tested gold zari.",
        ctaText: "Shop Kanjivaram Silk",
        ctaLink: "/products?category=kanjivaram-silk",
        isActive: true,
        order: 1
      },
      {
        id: "bridal-heritage",
        image: "/src/assets/images/hero_banarasi_bridal_1791698980254.jpg",
        headline: "Draped in Royalty, Cherished for Generations to Come.",
        subheadline: "Imperial Bridal Trousseau, the most cherished and timeless attire for grand Indian celebrations.",
        ctaText: "Explore Bridal Collection",
        ctaLink: "/products?category=bridal-heritage",
        isActive: true,
        order: 2
      },
      {
        id: "banarasi-royal-blue",
        image: "/src/assets/images/saree_banarasi_blue_1791699014715.jpg",
        headline: "Regal Midnight Silks with Radiant Metallic Luster.",
        subheadline: "Pure natural mulberry filaments interwoven with authentic silver and electroplated gold bullion.",
        ctaText: "Shop Banarasi Silk",
        ctaLink: "/products?category=banarasi-silk",
        isActive: true,
        order: 3
      },
      {
        id: "chanderi-organza",
        image: "/src/assets/images/saree_chanderi_pastel_1791699001746.jpg",
        headline: "Featherlight Elegance Shimmering with Delicate Gold Ashrafi.",
        subheadline: "Breathable translucent silk cotton handwoven for daytime celebrations and summer soirees.",
        ctaText: "Explore Chanderi Weaves",
        ctaLink: "/products?category=chanderi-organza",
        isActive: true,
        order: 4
      }
    ];
  }
  resolveNoticeImage(type, title = "") {
    const lowerTitle = title.toLowerCase();
    const matchedProd = this.products.find(
      (p) => lowerTitle.includes(p.name.toLowerCase()) || lowerTitle.includes(p.sku.toLowerCase())
    );
    if (matchedProd?.images?.[0]) return matchedProd.images[0];
    if (type === "NEW_ORDER" && this.orders.length > 0) {
      const ord = this.orders.find((o) => lowerTitle.includes(o.orderNumber.toLowerCase())) || this.orders[0];
      const firstItem = ord.items?.[0];
      const itemImg = firstItem?.product?.images?.[0];
      if (itemImg) return itemImg;
      const prod = this.products.find(
        (p) => p.id === firstItem?.productId || p.id === firstItem?.product?.id
      );
      if (prod?.images?.[0]) return prod.images[0];
    }
    if (type === "LOW_STOCK") {
      const lowProd = this.products.find((p) => Number(p.stock) <= 5);
      if (lowProd?.images?.[0]) return lowProd.images[0];
      return "/images/saree_kanjivaram_gold_1791698990300.jpg";
    }
    if (type === "NEW_CUSTOMER") return "/images/saree_chanderi_pastel_1791699001746.jpg";
    if (type === "NEWSLETTER") return "/images/saree_banarasi_blue_1791699014715.jpg";
    if (type === "ORDER_CANCELLED") return "/images/hero_banarasi_bridal_1791698980254.jpg";
    return "/images/hero_saree_royal_palace_1792385155671.jpg";
  }
  seedNotices() {
    const seeded = [];
    if (this.orders.length > 0) {
      const latestOrder = this.orders[0];
      const firstItem = latestOrder.items?.[0];
      const ordProd = this.products.find(
        (p) => p.id === firstItem?.productId || p.id === firstItem?.product?.id
      );
      const orderImage = firstItem?.product?.images?.[0] || ordProd?.images?.[0] || "/images/hero_banarasi_bridal_1791698980254.jpg";
      seeded.push({
        id: `notice-ord-${latestOrder.id}`,
        type: "NEW_ORDER",
        title: `Order ${latestOrder.orderNumber} (${latestOrder.paymentMethod})`,
        message: `${latestOrder.userName} placed an order worth \u20B9${Number(latestOrder.totalAmount || 0).toLocaleString("en-IN")}.`,
        severity: "success",
        link: "/admin/orders",
        image: orderImage,
        isRead: false,
        createdAt: latestOrder.createdAt || (/* @__PURE__ */ new Date()).toISOString()
      });
    }
    const lowStockProducts = this.products.filter((p) => Number(p.stock) <= 5);
    lowStockProducts.slice(0, 3).forEach((p, idx) => {
      seeded.push({
        id: `notice-stock-${p.id}-${idx}`,
        type: "LOW_STOCK",
        title: p.stock === 0 ? `Out of Stock: ${p.name}` : `Low Stock Alert: ${p.name}`,
        message: p.stock === 0 ? `Inventory exhausted (SKU: ${p.sku}). Please restock from Products Manager.` : `Only ${p.stock} piece${p.stock === 1 ? "" : "s"} remaining in weaver vault (SKU: ${p.sku}).`,
        severity: "warning",
        link: "/admin/products",
        image: p.images?.[0] || "/images/saree_kanjivaram_gold_1791698990300.jpg",
        isRead: false,
        createdAt: new Date(Date.now() - (idx + 1) * 18e5).toISOString()
      });
    });
    seeded.push({
      id: "notice-welcome-cms",
      type: "SYSTEM_NOTICE",
      title: "Storefront Notice Center Active",
      message: "Live notifications for new orders, cancellations, low stock alerts, and customer signups appear here.",
      severity: "info",
      link: "/admin/dashboard",
      image: "/images/hero_saree_royal_palace_1792385155671.jpg",
      isRead: false,
      createdAt: new Date(Date.now() - 36e5).toISOString()
    });
    this.notices = seeded;
  }
  addNotice(input) {
    const notice = {
      id: `notice-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
      type: input.type,
      title: input.title,
      message: input.message,
      severity: input.severity || "info",
      link: input.link || "/admin/dashboard",
      image: input.image || this.resolveNoticeImage(input.type, input.title),
      isRead: false,
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    this.notices = [notice, ...this.notices].slice(0, 50);
    this.save();
    return notice;
  }
  save() {
    try {
      const dir = path.dirname(DB_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(
        DB_FILE,
        JSON.stringify(
          {
            products: this.products,
            categories: this.categories,
            users: this.users,
            orders: this.orders,
            coupons: this.coupons,
            reviews: this.reviews,
            heroSlides: this.heroSlides,
            notices: this.notices
          },
          null,
          2
        ),
        "utf-8"
      );
    } catch (e) {
      console.error("Failed saving database.json", e);
    }
  }
}
export const db = new Database();
