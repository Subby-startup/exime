import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IUserProgress extends Document {
  userId: string;
  xp: number;
  streak: number;
  hearts: number;
  lastHeartRegen: Date;
  completedLessons: string[];
  seenIntros: Record<string, boolean>;
  isPro: boolean;
  proActivatedAt?: Date;
  referralCode?: string;
  upiId?: string;
  totalEarned: number;
  pendingPayout: number;
  totalReferrals: number;
  updatedAt: Date;
}

const UserProgressSchema = new Schema<IUserProgress>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    hearts: { type: Number, default: 5, min: 0, max: 5 },
    lastHeartRegen: { type: Date, default: () => new Date() },
    completedLessons: { type: [String], default: [] },
    seenIntros: { type: Schema.Types.Mixed, default: {} },
    isPro: { type: Boolean, default: false },
    proActivatedAt: { type: Date },
    referralCode: {
      type: String,
      unique: true,
      sparse: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    upiId: { type: String, trim: true },
    totalEarned: { type: Number, default: 0 },
    pendingPayout: { type: Number, default: 0 },
    totalReferrals: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const UserProgress: Model<IUserProgress> =
  mongoose.models.UserProgress ||
  mongoose.model<IUserProgress>("UserProgress", UserProgressSchema);