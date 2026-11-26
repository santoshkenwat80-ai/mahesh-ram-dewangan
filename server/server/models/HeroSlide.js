import mongoose, { Schema } from "mongoose";
const HeroSlideSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    image: { type: String, required: true },
    headline: { type: String, required: true, trim: true },
    subheadline: { type: String, default: "" },
    ctaText: { type: String, default: "Explore Collection" },
    ctaLink: { type: String, default: "/products" },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0, index: true }
  },
  { timestamps: true }
);
export const HeroSlide = mongoose.models.HeroSlide || mongoose.model("HeroSlide", HeroSlideSchema);
