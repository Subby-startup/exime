"use client";

import React from "react";
import { motion } from "framer-motion";
import { CheckCircle, Play, Sparkle } from "@phosphor-icons/react";
import type { ModeIntroMeta } from "@/data/catalog";
import { MascotStage } from "./MascotStage";

interface ModeIntroCardProps {
  meta: ModeIntroMeta;
  onStart: () => void;
}

export function ModeIntroCard({ meta, onStart }: ModeIntroCardProps) {
  return (
    <div className="flex h-[100dvh] w-full flex-col items-center justify-center bg-[#09090B] px-4 py-6">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="w-full max-w-[460px] space-y-5 rounded-3xl border border-white/15 bg-[#141417]/95 p-6 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#EAB308]/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#EAB308]">
            <Sparkle size={12} weight="fill" />
            {meta.badge}
          </span>
          <span className="text-xs font-bold text-[#94A3B8]">
            Why This Works
          </span>
        </div>

        <MascotStage
          persona={meta.persona}
          mood="happy"
          reactionTick={1}
          customLine={`Ready for ${meta.title}? Let's lock it into long-term memory!`}
        />

        <div className="space-y-2">
          <h1 className="text-xl font-black leading-tight text-[#E2E8F0]">
            {meta.headline}
          </h1>
          <p className="text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
            {meta.scienceSummary}
          </p>
        </div>

        <div className="space-y-2 rounded-2xl border border-white/10 bg-[#09090B]/70 p-3.5">
          {meta.bullets.map((b, idx) => (
            <div key={idx} className="flex items-start gap-2 text-xs text-[#E2E8F0]">
              <CheckCircle
                size={16}
                weight="fill"
                className="mt-0.5 shrink-0 text-[#F97316]"
              />
              <span>{b}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onStart}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-5 text-sm font-black text-[#09090B] shadow-lg shadow-orange-500/25 transition-all hover:bg-orange-400 active:scale-95"
        >
          <Play size={18} weight="fill" />
          <span>{meta.ctaLabel}</span>
        </button>
      </motion.div>
    </div>
  );
}
