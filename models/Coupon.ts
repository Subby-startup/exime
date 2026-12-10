import mongoose, { Schema, type Document, type Model } from "mongoose";

export type CouponType = "user" | "influencer";

export interface ICoupon extends Document {
  code: string;
  type: CouponType;
  ownerUserId: string;
  ownerName: string;
  ownerUpiId?: string;
  discountPercent: number;
  rewardAmount: number;
  usageCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CouponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["user", "influencer"],
      required: true,
    },
    ownerUserId: { type: String, required: true, index: true },
    ownerName: { type: String, required: true, trim: true },
    ownerUpiId: { type: String, trim: true },
    discountPercent: { type: Number, default: 10 },
    rewardAmount: { type: Number, required: true },
    usageCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Coupon: Model<ICoupon> =
  mongoose.models.Coupon || mongoose.model<ICoupon>("Coupon", CouponSchema);