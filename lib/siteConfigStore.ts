"use client";

import {
  EXAM_CATALOG,
  HERO_SLIDES,
  type ExamSubject,
  type HeroSlide,
} from "@/data/catalog";
import type { TopicOverride } from "@/models/SiteConfig";

export interface SiteConfigState {
  heroSlides: HeroSlide[];
  topicOverrides: Record<string, TopicOverride>;
}

const CONFIG_KEY = "rankflix_v2_site_config";

export function getDefaultSiteConfig(): SiteConfigState {
  return {
    heroSlides: HERO_SLIDES.map((s) => ({ ...s })),
    topicOverrides: {},
  };
}

export function loadLocalSiteConfig(): SiteConfigState {
  if (typeof window === "undefined") return getDefaultSiteConfig();
  try {
    const raw = window.localStorage.getItem(CONFIG_KEY);
    if (!raw) return getDefaultSiteConfig();
    const parsed = JSON.parse(raw) as Partial<SiteConfigState>;
    return {
      heroSlides:
        Array.isArray(parsed.heroSlides) && parsed.heroSlides.length > 0
          ? parsed.heroSlides
          : HERO_SLIDES.map((s) => ({ ...s })),
      topicOverrides:
        parsed.topicOverrides && typeof parsed.topicOverrides === "object"
          ? parsed.topicOverrides
          : {},
    };
  } catch {
    return getDefaultSiteConfig();
  }
}

export function saveLocalSiteConfig(cfg: SiteConfigState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore quota errors
  }
}

export async function fetchSiteConfig(): Promise<SiteConfigState> {
  const local = loadLocalSiteConfig();
  try {
    const res = await fetch("/api/admin/config", { cache: "no-store" });
    if (!res.ok) return local;
    const data = await res.json();
    if (data?.mode === "mongodb" && data.config) {
      const merged: SiteConfigState = {
        heroSlides:
          Array.isArray(data.config.heroSlides) &&
          data.config.heroSlides.length > 0
            ? data.config.heroSlides
            : HERO_SLIDES.map((s) => ({ ...s })),
        topicOverrides: data.config.topicOverrides ?? {},
      };
      saveLocalSiteConfig(merged);
      return merged;
    }
    return local;
  } catch {
    return local;
  }
}

export async function persistSiteConfig(
  cfg: SiteConfigState
): Promise<{ mode: "mongodb" | "localStorage" }> {
  saveLocalSiteConfig(cfg);
  try {
    const res = await fetch("/api/admin/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cfg),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.mode === "mongodb") return { mode: "mongodb" };
    }
  } catch {
    // Fallback cleanly to localStorage
  }
  return { mode: "localStorage" };
}

export async function resetSiteConfig(): Promise<SiteConfigState> {
  const fresh = getDefaultSiteConfig();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(CONFIG_KEY);
    } catch {
      // Ignore
    }
  }
  try {
    await fetch("/api/admin/config", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reset: true }),
    });
  } catch {
    // Ignore offline error
  }
  return fresh;
}

export function mergeCatalogWithOverrides(
  overrides: Record<string, TopicOverride>
): ExamSubject[] {
  return EXAM_CATALOG.map((subject) => ({
    ...subject,
    topics: subject.topics.map((topic) => {
      const ov = overrides[topic.id];
      if (!ov) return topic;
      return {
        ...topic,
        title: ov.title !== undefined ? ov.title : topic.title,
        subtitle: ov.subtitle !== undefined ? ov.subtitle : topic.subtitle,
        modeBadge: ov.modeBadge !== undefined ? ov.modeBadge : topic.modeBadge,
        imageUrl: ov.imageUrl !== undefined ? ov.imageUrl : topic.imageUrl,
        isPro: ov.isPro !== undefined ? ov.isPro : topic.isPro,
      };
    }),
  }));
}
