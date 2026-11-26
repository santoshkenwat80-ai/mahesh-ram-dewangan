import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Truck,
  RefreshCw,
  Award,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  Sparkles,
  CheckCircle
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SareeCircleNewsletter } from "./SareeCircleNewsletter";
import { ScrollReveal } from "../common/LuxuryMotion";
export const PinterestIcon = ({ className = "w-4 h-4" }) => <svg
  viewBox="0 0 24 24"
  fill="currentColor"
  className={className}
  aria-hidden="true"
>
    <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12C24.017 5.367 18.644 0 12.017 0z" />
  </svg>;
export const Footer = () => {
  const [policyModal, setPolicyModal] = useState(null);
  const prefersReduced = useReducedMotion();
  const openPolicy = (title, content) => {
    setPolicyModal({ title, content });
  };
  return <footer className="bg-[#3B101F] text-[#FFF8EE] border-t border-[#D4AF37]/40">
      {
    /* 1. Trust Pillars Strip */
  }
      <ScrollReveal>
        <div className="border-b border-[#641C32] py-6 bg-[#2A0A15]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-left">
              <div className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <Award className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">Silk Mark Certified</h4>
                  <p className="text-[11px] text-[#FFF8EE]/75">100% Pure Natural Handloom Silk</p>
                </div>
              </div>

              <div className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <Truck className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">Free Express Shipping</h4>
                  <p className="text-[11px] text-[#FFF8EE]/75">Pan-India delivery on orders above ₹2,000</p>
                </div>
              </div>

              <div className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <RefreshCw className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">7-Day Easy Returns</h4>
                  <p className="text-[11px] text-[#FFF8EE]/75">Doorstep pickup &amp; exchange policy</p>
                </div>
              </div>

              <div className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5">
                  <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-white">Secure Checkout</h4>
                  <p className="text-[11px] text-[#FFF8EE]/75">Razorpay, UPI, Cards &amp; COD</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {
    /* 2. 'Join our Saree Circle' Newsletter Signup */
  }
      <SareeCircleNewsletter />

      {
    /* 3. Main 4-Column Navigation Grid */
  }
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10">
          {
    /* Column 1: Brand Story & Direct Contact */
  }
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-3 group min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#641C32] to-[#2A0A15] text-[#D4AF37] flex items-center justify-center border border-[#D4AF37]/60 shadow-md shrink-0">
                <span className="font-serif text-lg font-bold">MD</span>
              </div>
              <div className="flex flex-col leading-none min-w-0">
                <span className="font-serif text-lg sm:text-2xl font-bold tracking-tight text-[#D4AF37] group-hover:text-[#FFF8EE] transition-colors truncate">
                  Maheshram Dewangan &amp; Bros.
                </span>
                <span className="text-[9px] uppercase tracking-[0.14em] sm:tracking-[0.16em] text-[#FFF8EE]/80 font-semibold mt-1 truncate">
                  Handloom Kosa Silk · Champa (C.G.)
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-[#FFF8EE]/85 leading-relaxed max-w-sm">
              Authentic Handloom Kosa, Tassar Silk Sarees, Salwar Suits, Dupattas, Shawls, Dress Materials, and Kosa Fabrics — woven directly by Champa master weavers with Silk Mark purity.
            </p>

            {
    /* Direct Manufacturer & Contact Info */
  }
            <div className="pt-1 text-xs text-[#FFF8EE]/90 space-y-2">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-white">Location:</strong> Gowshala Road, Champa - 495671 (C.G.)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a href="tel:09425505875" className="hover:text-[#D4AF37] transition-colors">
                  +91 94255 05875 / 07819-245152
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a href="mailto:maheshramdewangan1@gmail.com" className="hover:text-[#D4AF37] transition-colors">
                  maheshramdewangan1@gmail.com
                </a>
              </div>
            </div>

            {
    /* WhatsApp Quick Chat & Social Links */
  }
            <div className="pt-2 flex items-center gap-2.5 flex-wrap">
              <a
    href="https://wa.me/919425505875?text=Hello%20Maheshram%20Dewangan%20Bros,%20I%20have%20an%20inquiry%20about%20Handloom%20Kosa%20and%20Tassar%20Silk."
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-xs transition-colors"
  >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Us</span>
              </a>

              <a
    href="https://instagram.com"
    target="_blank"
    rel="noopener noreferrer"
    className="w-8 h-8 rounded-full bg-[#2A0A15] border border-[#D4AF37]/30 hover:bg-[#641C32] hover:text-[#D4AF37] text-[#FFF8EE] flex items-center justify-center transition-colors"
    aria-label="Instagram"
  >
                <Instagram className="w-3.5 h-3.5" />
              </a>

              <a
    href="https://facebook.com"
    target="_blank"
    rel="noopener noreferrer"
    className="w-8 h-8 rounded-full bg-[#2A0A15] border border-[#D4AF37]/30 hover:bg-[#641C32] hover:text-[#D4AF37] text-[#FFF8EE] flex items-center justify-center transition-colors"
    aria-label="Facebook"
  >
                <Facebook className="w-3.5 h-3.5" />
              </a>

              <a
    href="https://pinterest.com"
    target="_blank"
    rel="noopener noreferrer"
    className="w-8 h-8 rounded-full bg-[#2A0A15] border border-[#D4AF37]/30 hover:bg-[#641C32] hover:text-[#D4AF37] text-[#FFF8EE] flex items-center justify-center transition-colors"
    aria-label="Pinterest"
  >
                <PinterestIcon className="w-3.5 h-3.5" />
              </a>

              <a
    href="https://youtube.com"
    target="_blank"
    rel="noopener noreferrer"
    className="w-8 h-8 rounded-full bg-[#2A0A15] border border-[#D4AF37]/30 hover:bg-[#641C32] hover:text-[#D4AF37] text-[#FFF8EE] flex items-center justify-center transition-colors"
    aria-label="YouTube"
  >
                <Youtube className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {
    /* Column 2: Collections */
  }
          <div className="lg:col-span-3 sm:pl-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-3">
              Curated Looms &amp; Collections
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#FFF8EE]/85">
              <li>
                <Link to="/products?search=kosa" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Handloom Kosa Silk</span>
                </Link>
              </li>
              <li>
                <Link to="/products?search=tassar" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Tassar Silk Sarees</span>
                </Link>
              </li>
              <li>
                <Link to="/products?search=salwar" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Salwar Suits</span>
                </Link>
              </li>
              <li>
                <Link to="/products?search=dupatta" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Handwoven Dupattas</span>
                </Link>
              </li>
              <li>
                <Link to="/products?search=shawl" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Artisan Shawls</span>
                </Link>
              </li>
              <li>
                <Link to="/products?search=dress" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Dress Materials</span>
                </Link>
              </li>
              <li>
                <Link to="/products?search=fabric" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
                  <span className="text-[#D4AF37]">›</span>
                  <span>Kosa Fabrics</span>
                </Link>
              </li>
              <li className="pt-1">
                <Link to="/products" className="text-[#D4AF37] font-semibold hover:underline flex items-center gap-1">
                  <span>View All Collections &rarr;</span>
                </Link>
              </li>
            </ul>
          </div>

          {
    /* Column 3: Customer Support */
  }
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-3">
              Customer Support
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-[#FFF8EE]/85">
              <li>
                <Link to="/order-tracking" className="hover:text-[#D4AF37] transition-colors">
                  Track Order Status
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#D4AF37] transition-colors">
                  My Profile &amp; Orders
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#D4AF37] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#D4AF37] transition-colors">
                  About Location
                </Link>
              </li>
              <li>
                <button
    type="button"
    onClick={() => openPolicy(
      "7-Day Easy Returns & Exchange",
      "We provide 7-day doorstep return and exchange on all unworn items in original packaging with the Silk Mark tag intact."
    )}
    className="hover:text-[#D4AF37] transition-colors text-left cursor-pointer"
  >
                  Returns &amp; Exchange
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => openPolicy(
      "Shipping & Delivery Policy",
      "Complimentary insured express shipping across India on orders above \u20B92,000. Typical transit time is 3 to 5 business days."
    )}
    className="hover:text-[#D4AF37] transition-colors text-left cursor-pointer"
  >
                  Shipping Policy
                </button>
              </li>
              <li>
                <button
    type="button"
    onClick={() => openPolicy(
      "Privacy & Payment Security",
      "Your data is secured with enterprise 256-bit encryption. Payments are processed securely via RBI-licensed Razorpay gateway."
    )}
    className="hover:text-[#D4AF37] transition-colors text-left cursor-pointer"
  >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {
    /* Column 4: Artisan Heritage & Payments */
  }
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              Champa Handloom Heritage
            </h4>
            <p className="text-xs text-[#FFF8EE]/85 leading-relaxed">
              Chhattisgarh ke prasiddh Champa looms se pure Kosa silk, salwar suits, shawls, aur dress materials sidhe karigaron se prapt karein.
            </p>

            <div className="bg-[#2A0A15] p-3.5 rounded-xl border border-[#D4AF37]/35 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-[11px]">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>100% Pure Silk Mark &amp; Handloom Certified</span>
              </div>
              <p className="text-[11px] text-[#FFF8EE]/75">
                Handloom Weaver House: Maheshram Dewangan &amp; Bros., Gowshala Road, Champa (C.G.).
              </p>
              <div className="pt-1 flex items-center justify-between text-[10px] text-[#D4AF37] border-t border-[#641C32] font-mono">
                <span>MFR: CHMP-CG-495671</span>
                <span>SILK MARK INDIA</span>
              </div>
            </div>
          </div>
        </div>

        {
    /* 4. Bottom Legal & Payment Info Bar */
  }
        <div className="border-t border-[#641C32] mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-[#FFF8EE]/75 gap-3">
          <p className="text-center sm:text-left">
            © {(/* @__PURE__ */ new Date()).getFullYear()} Maheshram Dewangan &amp; Bros. · Handloom Tussar Silk Manufacturer, Champa (C.G.)
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-[#D4AF37] font-medium">
            <span>Razorpay Verified</span>
            <span>·</span>
            <span>UPI / RuPay / Visa</span>
            <span>·</span>
            <span>Silk Mark Certified</span>
            <span>·</span>
            <span>100% Secure Checkout</span>
          </div>
        </div>
      </div>

      {
    /* Policy Details Modal Dialog */
  }
      <AnimatePresence>
        {policyModal && <motion.div
    initial={prefersReduced ? false : { opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={prefersReduced ? void 0 : { opacity: 0 }}
    transition={{ duration: 0.18 }}
    className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    onClick={() => setPolicyModal(null)}
  >
            <motion.div
    initial={prefersReduced ? false : { opacity: 0, scale: 0.94, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={prefersReduced ? void 0 : { opacity: 0, scale: 0.96, y: 6 }}
    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    className="bg-white border border-[#D4AF37]/50 text-[#241B1D] rounded-2xl max-w-md w-full p-6 shadow-2xl relative"
    onClick={(e) => e.stopPropagation()}
  >
              <h3 className="font-serif text-lg font-bold text-[#641C32] mb-3">
                {policyModal.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-700 leading-relaxed mb-6">
                {policyModal.content}
              </p>
              <div className="flex justify-end">
                <button
    type="button"
    onClick={() => setPolicyModal(null)}
    className="px-4 py-2 bg-[#641C32] text-white text-xs font-semibold rounded-lg hover:bg-[#3B101F] transition-colors cursor-pointer active:scale-95"
  >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>}
      </AnimatePresence>
    </footer>;
};
export default Footer;
