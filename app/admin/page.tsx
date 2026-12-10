"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowCounterClockwise,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle,
  Crown,
  FloppyDisk,
  Image as ImageIcon,
  LockKey,
  Plus,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { EXAM_CATALOG, type HeroSlide } from "@/data/catalog";
import { CouponsPayoutsTab } from "@/components/admin/CouponsPayoutsTab";
import type { TopicOverride } from "@/models/SiteConfig";
import {
  fetchSiteConfig,
  mergeCatalogWithOverrides,
  persistSiteConfig,
  resetSiteConfig,
  type SiteConfigState,
} from "@/lib/siteConfigStore";

const ADMIN_PASSCODE = process.env.NEXT_PUBLIC_ADMIN_PASSCODE || "admin123";
const AUTH_SESSION_KEY = "rankflix_admin_unlocked";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function AdminDashboardPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState("");
  const [authError, setAuthError] = useState(false);

  const [tab, setTab] = useState<"banners" | "topics" | "coupons">("banners");
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    EXAM_CATALOG[0].id
  );
  const [config, setConfig] = useState<SiteConfigState>({
    heroSlides: [],
    topicOverrides: {},
  });
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.sessionStorage.getItem(AUTH_SESSION_KEY) === "true") {
        setUnlocked(true);
      }
    }
    fetchSiteConfig().then(setConfig);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passInput.trim() === ADMIN_PASSCODE) {
      setUnlocked(true);
      setAuthError(false);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(AUTH_SESSION_KEY, "true");
      }
    } else {
      setAuthError(true);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    const res = await persistSiteConfig(config);
    setSaving(false);
    setStatusMsg(
      res.mode === "mongodb"
        ? "Saved to MongoDB — live on Home!"
        : "Saved locally (localStorage) — live on Home!"
    );
    window.setTimeout(() => setStatusMsg(null), 3500);
  };

  const handleReset = async () => {
    const fresh = await resetSiteConfig();
    setConfig(fresh);
    setStatusMsg("Reset to default banners & posters.");
    window.setTimeout(() => setStatusMsg(null), 3000);
  };

  // Banner CRUD
  const updateSlide = (idx: number, patch: Partial<HeroSlide>) => {
    setConfig((prev) => {
      const next = [...prev.heroSlides];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, heroSlides: next };
    });
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    setConfig((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.heroSlides.length) return prev;
      const next = [...prev.heroSlides];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, heroSlides: next };
    });
  };

  const deleteSlide = (idx: number) => {
    setConfig((prev) => {
      if (prev.heroSlides.length <= 1) return prev;
      return {
        ...prev,
        heroSlides: prev.heroSlides.filter((_, i) => i !== idx),
      };
    });
  };

  const addSlide = () => {
    const newSlide: HeroSlide = {
      id: `slide-${Date.now()}`,
      tag: "NEW FEATURED DRILL",
      title: "New Competitive Exam Banner",
      subtitle: "Add a crisp description and drop in your 16:9 poster image.",
      ctaLabel: "Play Now",
      ctaHref: "/play/polity-articles-writs",
      actionType: "route",
      imageUrl: "/assets/banners/slide-1.svg",
      gradient: "from-orange-600/35 via-[#1c130d] to-[#09090B]",
    };
    setConfig((prev) => ({
      ...prev,
      heroSlides: [...prev.heroSlides, newSlide],
    }));
  };

  // Topic Override CRUD
  const updateTopic = (topicId: string, patch: Partial<TopicOverride>) => {
    setConfig((prev) => ({
      ...prev,
      topicOverrides: {
        ...prev.topicOverrides,
        [topicId]: { ...(prev.topicOverrides[topicId] ?? {}), ...patch },
      },
    }));
  };

  if (!unlocked) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#09090B] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-[400px] space-y-5 rounded-3xl border border-white/15 bg-[#141417] p-6 shadow-2xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#09090B]">
              <LockKey size={24} weight="duotone" className="text-[#EAB308]" />
            </div>
            <div>
              <h1 className="text-lg font-black text-[#E2E8F0]">
                RankFlix Admin CMS
              </h1>
              <p className="text-xs text-[#94A3B8]">
                Enter passcode to manage banners &amp; posters
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#94A3B8]">
              Admin Passcode
            </label>
            <input
              type="password"
              value={passInput}
              onChange={(e) => {
                setPassInput(e.target.value);
                setAuthError(false);
              }}
              placeholder="Default: admin123"
              className="w-full rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-[#E2E8F0] outline-none focus:border-[#F97316]"
            />
            {authError && (
              <p className="text-xs font-bold text-[#EF4444]">
                Incorrect passcode. Try again (default: admin123).
              </p>
            )}
          </div>

          <button
            type="submit"
            className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[#F97316] text-sm font-black text-[#09090B] hover:bg-orange-400 active:scale-95"
          >
            Unlock CMS Dashboard
          </button>

          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#94A3B8] hover:text-[#E2E8F0]"
          >
            <ArrowLeft size={14} />
            <span>Back to Home</span>
          </Link>
        </form>
      </div>
    );
  }

  const mergedSubjects = mergeCatalogWithOverrides(config.topicOverrides);
  const activeSubject =
    mergedSubjects.find((s) => s.id === selectedSubjectId) ?? mergedSubjects[0];

  return (
    <div className="min-h-[100dvh] bg-[#09090B] pb-16 text-[#E2E8F0]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#141417] text-[#94A3B8] hover:text-[#E2E8F0]"
            >
              <ArrowLeft size={18} weight="bold" />
            </Link>
            <div>
              <h1 className="text-base font-black text-[#E2E8F0] sm:text-lg">
                RankFlix Poster &amp; Banner CMS
              </h1>
              <p className="text-[11px] text-[#94A3B8]">
                No-code editor • Changes reflect live on /
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#141417] px-3 text-xs font-bold text-[#94A3B8] hover:text-[#E2E8F0]"
            >
              <ArrowCounterClockwise size={15} />
              <span>Reset Defaults</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-xs font-black text-[#09090B] shadow-lg shadow-orange-500/20 hover:bg-orange-400 active:scale-95 disabled:opacity-50"
            >
              <FloppyDisk size={16} weight="fill" />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {statusMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#10B981]/50 bg-[#10B981]/15 px-4 py-3 text-xs font-bold text-[#10B981]">
            <CheckCircle size={18} weight="fill" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 rounded-2xl border border-white/10 bg-[#141417] p-1.5">
          <button
            type="button"
            onClick={() => setTab("banners")}
            className={`flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-wider transition-all sm:text-sm ${
              tab === "banners"
                ? "bg-[#F97316] text-[#09090B]"
                : "text-[#94A3B8] hover:text-[#E2E8F0]"
            }`}
          >
            1. Hero Banners ({config.heroSlides.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("topics")}
            className={`flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-wider transition-all sm:text-sm ${
              tab === "topics"
                ? "bg-[#F97316] text-[#09090B]"
                : "text-[#94A3B8] hover:text-[#E2E8F0]"
            }`}
          >
            2. Subjects &amp; Posters
          </button>
          <button
            type="button"
            onClick={() => setTab("coupons")}
            className={`flex-1 rounded-xl py-2.5 text-xs font-black uppercase tracking-wider transition-all sm:text-sm ${
              tab === "coupons"
                ? "bg-[#F97316] text-[#09090B]"
                : "text-[#94A3B8] hover:text-[#E2E8F0]"
            }`}
          >
            3. Coupons &amp; Payouts
          </button>
        </div>

        {/* TAB 1: HERO BANNERS MANAGER */}
        {tab === "banners" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#EAB308]">
                Hero Carousel Slides
              </h2>
              <button
                type="button"
                onClick={addSlide}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#F97316]/40 bg-[#F97316]/15 px-3.5 text-xs font-extrabold text-[#F97316]"
              >
                <Plus size={15} weight="bold" />
                <span>Add Slide</span>
              </button>
            </div>

            {config.heroSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className="grid grid-cols-1 gap-5 rounded-3xl border border-white/12 bg-[#141417] p-5 lg:grid-cols-12"
              >
                {/* Live 16:9 Preview */}
                <div className="space-y-2 lg:col-span-5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-[#94A3B8]">
                    <span>Slide #{idx + 1} • Live 16:9 Preview</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, -1)}
                        disabled={idx === 0}
                        className="rounded-lg border border-white/10 p-1.5 hover:border-[#F97316] disabled:opacity-30"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSlide(idx, 1)}
                        disabled={idx === config.heroSlides.length - 1}
                        className="rounded-lg border border-white/10 p-1.5 hover:border-[#F97316] disabled:opacity-30"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteSlide(idx)}
                        disabled={config.heroSlides.length <= 1}
                        className="rounded-lg border border-[#EF4444]/30 p-1.5 text-[#EF4444] disabled:opacity-30"
                      >
                        <Trash size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-[#09090B]">
                    {slide.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={slide.imageUrl}
                        alt={slide.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/50 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <span className="rounded-full bg-[#09090B]/80 px-2 py-0.5 text-[9px] font-black uppercase text-[#EAB308]">
                        {slide.tag}
                      </span>
                      <p className="mt-1 line-clamp-1 text-sm font-black text-[#E2E8F0]">
                        {slide.title}
                      </p>
                      <p className="line-clamp-1 text-[10px] text-[#94A3B8]">
                        {slide.subtitle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
                  <div>
                    <label className="text-[11px] font-bold text-[#94A3B8]">
                      Title
                    </label>
                    <input
                      type="text"
                      value={slide.title}
                      onChange={(e) =>
                        updateSlide(idx, { title: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#94A3B8]">
                      Tag Badge
                    </label>
                    <input
                      type="text"
                      value={slide.tag}
                      onChange={(e) =>
                        updateSlide(idx, { tag: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-[#94A3B8]">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={slide.subtitle}
                      onChange={(e) =>
                        updateSlide(idx, { subtitle: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#94A3B8]">
                      CTA Button Text
                    </label>
                    <input
                      type="text"
                      value={slide.ctaLabel}
                      onChange={(e) =>
                        updateSlide(idx, { ctaLabel: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#94A3B8]">
                      Target Route / Link
                    </label>
                    <input
                      type="text"
                      value={slide.ctaHref}
                      onChange={(e) =>
                        updateSlide(idx, {
                          ctaHref: e.target.value,
                          actionType:
                            e.target.value === "#pro" ? "pro-modal" : "route",
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-[#94A3B8]">
                      Banner Image URL or Local Upload
                    </label>
                    <div className="mt-1 flex gap-2">
                      <input
                        type="text"
                        value={slide.imageUrl}
                        onChange={(e) =>
                          updateSlide(idx, { imageUrl: e.target.value })
                        }
                        placeholder="/assets/banners/slide-1.svg or https://..."
                        className="min-w-0 flex-1 rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#EAB308]/15 px-3 py-2 text-xs font-extrabold text-[#EAB308] hover:bg-[#EAB308]/25">
                        <UploadSimple size={15} weight="bold" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            const url = await fileToDataUrl(f);
                            updateSlide(idx, { imageUrl: url });
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 2: SUBJECTS & TOPIC POSTERS MANAGER */}
        {tab === "topics" && (
          <div className="space-y-4">
            <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
              {mergedSubjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSubjectId(s.id)}
                  className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-extrabold transition-all ${
                    s.id === activeSubject.id
                      ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                      : "border-white/12 bg-[#141417] text-[#94A3B8] hover:text-[#E2E8F0]"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {activeSubject.topics.map((topic) => (
                <div
                  key={topic.id}
                  className="space-y-3.5 rounded-3xl border border-white/12 bg-[#141417] p-4"
                >
                  {/* Live 16:10 Poster Preview */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/12 bg-[#09090B]">
                    {topic.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={topic.imageUrl}
                        alt={topic.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#94A3B8]">
                        <ImageIcon size={32} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-transparent" />
                    <div className="absolute right-3 top-3">
                      {topic.isPro ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#EAB308] to-[#D4AF37] px-2.5 py-0.5 text-[10px] font-black text-[#09090B]">
                          <Crown size={11} weight="fill" /> PRO
                        </span>
                      ) : (
                        <span className="rounded-full border border-[#F97316]/40 bg-[#09090B]/80 px-2.5 py-0.5 text-[10px] font-black text-[#F97316]">
                          {topic.modeBadge}
                        </span>
                      )}
                    </div>
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <p className="truncate text-sm font-black text-[#E2E8F0]">
                        {topic.title}
                      </p>
                      <p className="truncate text-[11px] text-[#94A3B8]">
                        {topic.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Fields */}
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-[11px] font-bold text-[#94A3B8]">
                        Poster Image URL / Upload
                      </label>
                      <div className="mt-1 flex gap-2">
                        <input
                          type="text"
                          value={topic.imageUrl}
                          onChange={(e) =>
                            updateTopic(topic.id, { imageUrl: e.target.value })
                          }
                          className="min-w-0 flex-1 rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#D4AF37]/40 bg-[#EAB308]/15 px-3 py-2 text-xs font-extrabold text-[#EAB308]">
                          <UploadSimple size={14} weight="bold" />
                          <span>Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const url = await fileToDataUrl(f);
                              updateTopic(topic.id, { imageUrl: url });
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[11px] font-bold text-[#94A3B8]">
                          Title
                        </label>
                        <input
                          type="text"
                          value={topic.title}
                          onChange={(e) =>
                            updateTopic(topic.id, { title: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-[#94A3B8]">
                          Game Mode Badge
                        </label>
                        <input
                          type="text"
                          value={topic.modeBadge}
                          onChange={(e) =>
                            updateTopic(topic.id, { modeBadge: e.target.value })
                          }
                          className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-[#94A3B8]">
                        Short Description
                      </label>
                      <input
                        type="text"
                        value={topic.subtitle}
                        onChange={(e) =>
                          updateTopic(topic.id, { subtitle: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-white/12 bg-[#09090B] px-3 py-2 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
                      />
                    </div>

                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#09090B] px-3 py-2.5 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5 text-[#E2E8F0]">
                        <Crown size={14} weight="fill" className="text-[#EAB308]" />
                        Lock as Pro Vault (`isPro`)
                      </span>
                      <input
                        type="checkbox"
                        checked={topic.isPro}
                        onChange={(e) =>
                          updateTopic(topic.id, { isPro: e.target.checked })
                        }
                        className="h-4 w-4 accent-[#F97316]"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === "coupons" && <CouponsPayoutsTab />}
      </main>
    </div>
  );
}