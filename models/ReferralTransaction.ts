import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { CouponType } from "./Coupon";

export type PayoutStatus = "pending" | "paid";

export interface IReferralTransaction extends Document {
  buyerUserId: string;
  couponCode: string;
  couponType: CouponType;
  ownerUserId: string;
  ownerName: string;
  ownerUpiId?: string;
  originalAmount: number;
  paidAmount: number;
  rewardAmount: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  payoutStatus: PayoutStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ReferralTransactionSchema = new Schema<IReferralTransaction>(
  {
    buyerUserId: { type: String, required: true, index: true },
    couponCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    couponType: {
      type: String,
      enum: ["user", "influencer"],
      required: true,
    },
    ownerUserId: { type: String, required: true, index: true },
    ownerName: { type: String, required: true },
    ownerUpiId: { type: String, trim: true },
    originalAmount: { type: Number, default: 199 },
    paidAmount: { type: Number, default: 179 },
    rewardAmount: { type: Number, required: true },
    razorpayOrderId: { type: String, required: true },
    razorpayPaymentId: { type: String, required: true, unique: true },
    payoutStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
);

export const ReferralTransaction: Model<IReferralTransaction> =
  mongoose.models.ReferralTransaction ||
  mongoose.model<IReferralTransaction>(
    "ReferralTransaction",
    ReferralTransactionSchema
  );