import mongoose, { Schema } from "mongoose";
const AdminNoticeSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    type: {
      type: String,
      enum: ["NEW_ORDER", "LOW_STOCK", "ORDER_CANCELLED", "NEW_CUSTOMER", "NEWSLETTER", "SYSTEM_NOTICE"],
      default: "SYSTEM_NOTICE"
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    severity: {
      type: String,
      enum: ["info", "warning", "urgent", "success"],
      default: "info"
    },
    link: { type: String, default: "/admin/dashboard" },
    image: { type: String, default: "" },
    isRead: { type: Boolean, default: false, index: true }
  },
  { timestamps: true }
);
export const AdminNotice = mongoose.models.AdminNotice || mongoose.model("AdminNotice", AdminNoticeSchema);
