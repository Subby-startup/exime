"use client";

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 60 * 60 * 1000; // 1 heart per hour

export interface LocalProgress {
  userId?: string;
  xp: number;
  streak: number;
  hearts: number;
  lastHeartRegen: number;
  completedLessons: string[];
  seenIntros: Record<string, boolean>;
  isPro: boolean;
  proActivatedAt?: string;
  referralCode?: string;
  upiId?: string;
  totalEarned: number;
  pendingPayout: number;
  totalReferrals: number;
}

const STORAGE_KEY = "rankflix_v2_progress";

function defaultProgress(): LocalProgress {
  return {
    xp: 0,
    streak: 0,
    hearts: MAX_HEARTS,
    lastHeartRegen: Date.now(),
    completedLessons: [],
    seenIntros: {},
    isPro: false,
    totalEarned: 0,
    pendingPayout: 0,
    totalReferrals: 0,
  };
}

export function applyHeartRegen(p: LocalProgress): LocalProgress {
  if (p.isPro || p.hearts >= MAX_HEARTS) {
    return { ...p, hearts: MAX_HEARTS, lastHeartRegen: Date.now() };
  }
  const now = Date.now();
  const elapsed = now - p.lastHeartRegen;
  if (elapsed < HEART_REGEN_MS) return p;

  const gained = Math.floor(elapsed / HEART_REGEN_MS);
  const nextHearts = Math.min(MAX_HEARTS, p.hearts + gained);
  return {
    ...p,
    hearts: nextHearts,
    lastHeartRegen:
      nextHearts >= MAX_HEARTS ? now : p.lastHeartRegen + gained * HEART_REGEN_MS,
  };
}

export function loadProgress(): LocalProgress {
  if (typeof window === "undefined") return defaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultProgress();
    const parsed = JSON.parse(raw) as Partial<LocalProgress>;
    const hydrated: LocalProgress = {
      userId: parsed.userId,
      xp: typeof parsed.xp === "number" ? parsed.xp : 0,
      streak: typeof parsed.streak === "number" ? parsed.streak : 0,
      hearts:
        typeof parsed.hearts === "number"
          ? Math.max(0, Math.min(MAX_HEARTS, parsed.hearts))
          : MAX_HEARTS,
      lastHeartRegen:
        typeof parsed.lastHeartRegen === "number"
          ? parsed.lastHeartRegen
          : Date.now(),
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons
        : [],
      seenIntros:
        parsed.seenIntros && typeof parsed.seenIntros === "object"
          ? parsed.seenIntros
          : {},
      isPro: Boolean(parsed.isPro),
      proActivatedAt: parsed.proActivatedAt,
      referralCode: parsed.referralCode,
      upiId: parsed.upiId,
      totalEarned: typeof parsed.totalEarned === "number" ? parsed.totalEarned : 0,
      pendingPayout:
        typeof parsed.pendingPayout === "number" ? parsed.pendingPayout : 0,
      totalReferrals:
        typeof parsed.totalReferrals === "number" ? parsed.totalReferrals : 0,
    };
    const regened = applyHeartRegen(hydrated);
    saveProgress(regened);
    return regened;
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress: LocalProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function mergeProgress(
  cloud: LocalProgress,
  local: LocalProgress
): LocalProgress {
  return applyHeartRegen({
    userId: cloud.userId ?? local.userId,
    xp: Math.max(cloud.xp, local.xp),
    streak: Math.max(cloud.streak, local.streak),
    hearts: Math.max(cloud.hearts, local.hearts),
    lastHeartRegen: cloud.lastHeartRegen || local.lastHeartRegen,
    completedLessons: Array.from(
      new Set([...cloud.completedLessons, ...local.completedLessons])
    ),
    seenIntros: { ...cloud.seenIntros, ...local.seenIntros },
    isPro: cloud.isPro || local.isPro,
    proActivatedAt: cloud.proActivatedAt ?? local.proActivatedAt,
    referralCode: cloud.referralCode ?? local.referralCode,
    upiId: cloud.upiId ?? local.upiId,
    totalEarned: Math.max(cloud.totalEarned, local.totalEarned),
    pendingPayout: Math.max(cloud.pendingPayout, local.pendingPayout),
    totalReferrals: Math.max(cloud.totalReferrals, local.totalReferrals),
  });
}

export async function syncProgressWithCloud(
  isAuthenticated: boolean
): Promise<LocalProgress> {
  const local = loadProgress();
  if (!isAuthenticated) return local;

  try {
    const res = await fetch("/api/progress", { cache: "no-store" });
    if (!res.ok) return local;
    const data = await res.json();
    if (data?.mode !== "mongodb" || !data.progress) {
      return local;
    }

    const cloud: LocalProgress = applyHeartRegen({
      userId: data.progress.userId,
      xp: typeof data.progress.xp === "number" ? data.progress.xp : 0,
      streak: typeof data.progress.streak === "number" ? data.progress.streak : 0,
      hearts:
        typeof data.progress.hearts === "number"
          ? data.progress.hearts
          : MAX_HEARTS,
      lastHeartRegen:
        typeof data.progress.lastHeartRegen === "number"
          ? data.progress.lastHeartRegen
          : Date.now(),
      completedLessons: Array.isArray(data.progress.completedLessons)
        ? data.progress.completedLessons
        : [],
      seenIntros: data.progress.seenIntros ?? {},
      isPro: Boolean(data.progress.isPro),
      proActivatedAt: data.progress.proActivatedAt,
      referralCode: data.progress.referralCode,
      upiId: data.progress.upiId,
      totalEarned:
        typeof data.progress.totalEarned === "number"
          ? data.progress.totalEarned
          : 0,
      pendingPayout:
        typeof data.progress.pendingPayout === "number"
          ? data.progress.pendingPayout
          : 0,
      totalReferrals:
        typeof data.progress.totalReferrals === "number"
          ? data.progress.totalReferrals
          : 0,
    });

    const hasGuestProgress =
      local.xp > cloud.xp ||
      local.streak > cloud.streak ||
      local.completedLessons.some((id) => !cloud.completedLessons.includes(id)) ||
      Object.keys(local.seenIntros).some((k) => !cloud.seenIntros[k]) ||
      (local.isPro && !cloud.isPro);

    if (hasGuestProgress) {
      const merged = mergeProgress(cloud, local);
      saveProgress(merged);
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...merged, mergeGuest: true }),
      }).catch(() => {});
      return merged;
    }

    saveProgress(cloud);
    return cloud;
  } catch {
    return local;
  }
}

export async function persistProgress(
  progress: LocalProgress,
  isAuthenticated: boolean
): Promise<void> {
  saveProgress(progress);
  if (!isAuthenticated) return;
  try {
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(progress),
    });
  } catch {
    // Offline fallback stays safely in localStorage
  }
}

export function getMsUntilNextHeart(progress: LocalProgress): number {
  if (progress.isPro || progress.hearts >= MAX_HEARTS) return 0;
  const remaining = HEART_REGEN_MS - (Date.now() - progress.lastHeartRegen);
  return Math.max(0, remaining);
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}