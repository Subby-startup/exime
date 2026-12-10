"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { CaretLeft, CaretRight, Crown, Play, Sparkle } from "@phosphor-icons/react";
import { HERO_SLIDES, type HeroSlide } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface HeroBannerProps {
  slides?: HeroSlide[];
  onOpenProModal: () => void;
}

export function HeroBanner({ slides, onOpenProModal }: HeroBannerProps) {
  const router = useRouter();
  const activeList = slides && slides.length > 0 ? slides : HERO_SLIDES;
  const [index, setIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (index >= activeList.length) setIndex(0);
  }, [activeList.length, index]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeList.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [activeList.length]);

  const activeSlide: HeroSlide = activeList[index] ?? activeList[0];
  const imgKey = `${activeSlide.id}-${activeSlide.imageUrl}`;
  const hasBannerImage = Boolean(activeSlide.imageUrl) && !failedImages[imgKey];

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -55) setIndex((p) => (p + 1) % activeList.length);
    else if (info.offset.x > 55) setIndex((p) => (p - 1 + activeList.length) % activeList.length);
  };

  return (
    <section className="relative mx-auto w-full max-w-7xl px-4 pt-4 sm:px-6">
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.25}
        onDragEnd={handleDragEnd}
        className="relative h-[270px] overflow-hidden rounded-3xl border border-white/15 bg-[#141417] shadow-2xl sm:h-[310px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0.25 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.32 }}
            className={`relative flex h-full flex-col justify-end bg-gradient-to-br p-5 sm:p-8 ${activeSlide.gradient}`}
          >
            {hasBannerImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeSlide.imageUrl}
                alt={activeSlide.title}
                onError={() =>
                  setFailedImages((prev) => ({ ...prev, [imgKey]: true }))
                }
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/60 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09090B]/85 via-[#09090B]/35 to-transparent" />

            <div className="relative z-10 max-w-xl space-y-2.5 sm:space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#09090B]/80 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#EAB308]">
                <Sparkle size={13} weight="fill" />
                {activeSlide.tag}
              </span>
              <h1 className="line-clamp-2 text-2xl font-black leading-tight text-[#E2E8F0] sm:text-4xl">
                {activeSlide.title}
              </h1>
              <p className="line-clamp-2 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                {activeSlide.subtitle}
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.playTick();
                    if (activeSlide.actionType === "pro-modal" || activeSlide.ctaHref === "#pro") {
                      onOpenProModal();
                    } else {
                      router.push(activeSlide.ctaHref);
                    }
                  }}
                  className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 text-sm font-black transition-all active:scale-95 ${
                    activeSlide.actionType === "pro-modal" || activeSlide.ctaHref === "#pro"
                      ? "bg-gradient-to-r from-[#EAB308] to-[#D4AF37] text-[#09090B]"
                      : "bg-[#F97316] text-[#09090B] shadow-lg shadow-orange-500/25 hover:bg-orange-400"
                  }`}
                >
                  {activeSlide.actionType === "pro-modal" || activeSlide.ctaHref === "#pro" ? (
                    <Crown size={18} weight="fill" />
                  ) : (
                    <Play size={18} weight="fill" />
                  )}
                  <span>{activeSlide.ctaLabel}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <button
          type="button"
          aria-label="Previous slide"
          onClick={() => setIndex((p) => (p - 1 + activeList.length) % activeList.length)}
          className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#09090B]/75 text-[#E2E8F0] sm:flex"
        >
          <CaretLeft size={18} weight="bold" />
        </button>
        <button
          type="button"
          aria-label="Next slide"
          onClick={() => setIndex((p) => (p + 1) % activeList.length)}
          className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#09090B]/75 text-[#E2E8F0] sm:flex"
        >
          <CaretRight size={18} weight="bold" />
        </button>

        <div className="absolute bottom-4 right-5 z-20 flex items-center gap-1.5">
          {activeList.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setIndex(idx)}
              className={`h-2 rounded-full transition-all ${
                idx === index ? "w-7 bg-[#F97316]" : "w-2 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
