"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ClockCountdown, Crown, FirstAidKit, HeartBreak } from "@phosphor-icons/react";
import { formatCountdown, getMsUntilNextHeart, type LocalProgress } from "@/lib/progressStore";
import type { MascotPersona } from "@/data/catalog";
import { MascotStage } from "./MascotStage";

interface HeartsModalProps {
  persona: MascotPersona;
  progress: LocalProgress;
  onPracticeRecovery: () => void;
  onUpgradePro: () => void;
  onGoHome: () => void;
}

export function HeartsModal({
  persona,
  progress,
  onPracticeRecovery,
  onUpgradePro,
  onGoHome,
}: HeartsModalProps) {
  const [msLeft, setMsLeft] = useState<number>(() =>
    getMsUntilNextHeart(progress)
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setMsLeft(getMsUntilNextHeart(progress));
    }, 1000);
    return () => window.clearInterval(id);
  }, [progress]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/85 p-4 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-[440px] space-y-4 rounded-3xl border border-[#EF4444]/45 bg-[#141417] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EF4444]/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#EF4444]">
            <HeartBreak size={14} weight="fill" />
            0 / 5 Hearts Left
          </span>
          <span className="text-[11px] font-bold text-[#94A3B8]">
            100% Ad-Free
          </span>
        </div>

        <MascotStage
          persona={persona}
          mood="sad"
          reactionTick={9}
          customLine="Court Adjourned! Out of Hearts — practice 3 PYQs to earn +1 Heart instantly!"
        />

        <div className="rounded-2xl border border-white/10 bg-[#09090B] p-3.5 text-center">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#94A3B8]">
            <ClockCountdown size={16} weight="duotone" className="text-[#F97316]" />
            Next free heart regenerates in
          </p>
          <p className="mt-1 font-mono text-2xl font-black text-[#E2E8F0]">
            {formatCountdown(msLeft)}
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onPracticeRecovery}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F97316] px-4 text-sm font-black text-[#09090B] transition-all hover:bg-orange-400 active:scale-95"
          >
            <FirstAidKit size={18} weight="fill" />
            <span>Practice 3 Mistakes to Earn +1 Heart</span>
          </button>

          <button
            type="button"
            onClick={onUpgradePro}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#EAB308] to-[#D4AF37] px-4 text-sm font-black text-[#09090B] transition-all hover:brightness-110 active:scale-95"
          >
            <Crown size={18} weight="fill" />
            <span>Go Pro — Unlimited Hearts (₹199/yr)</span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            className="flex min-h-[44px] w-full items-center justify-center rounded-xl border border-white/10 text-xs font-bold text-[#94A3B8] hover:text-[#E2E8F0]"
          >
            Return to Home
          </button>
        </div>
      </motion.div>
    </div>
  );
}
