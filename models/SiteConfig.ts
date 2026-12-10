import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { HeroSlide } from "@/data/catalog";

export interface TopicOverride {
  title?: string;
  subtitle?: string;
  modeBadge?: string;
  imageUrl?: string;
  isPro?: boolean;
}

export interface ISiteConfig extends Document {
  configId: string;
  heroSlides: HeroSlide[];
  topicOverrides: Record<string, TopicOverride>;
  updatedAt: Date;
}

const HeroSlideSchema = new Schema(
  {
    id: { type: String, required: true },
    tag: { type: String, required: true },
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    ctaLabel: { type: String, required: true },
    ctaHref: { type: String, required: true },
    actionType: { type: String, enum: ["route", "pro-modal"], default: "route" },
    imageUrl: { type: String, required: true },
    gradient: { type: String, default: "from-orange-600/35 via-[#1c130d] to-[#09090B]" },
  },
  { _id: false }
);

const SiteConfigSchema = new Schema<ISiteConfig>(
  {
    configId: { type: String, required: true, unique: true, default: "default" },
    heroSlides: { type: [HeroSlideSchema], default: [] },
    topicOverrides: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const SiteConfig: Model<ISiteConfig> =
  mongoose.models.SiteConfig ||
  mongoose.model<ISiteConfig>("SiteConfig", SiteConfigSchema);
