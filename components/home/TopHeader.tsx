"use client";

import React from "react";
import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import {
  Crown,
  Flame,
  GearSix,
  Gift,
  Heart,
  SignIn,
  Sparkle,
} from "@phosphor-icons/react";
import { MAX_HEARTS, type LocalProgress } from "@/lib/progressStore";
import { SoundToggle } from "@/components/ui/SoundToggle";

export function TopHeader({
  progress,
  onOpenPro,
}: {
  progress: LocalProgress;
  onOpenPro: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#F97316]/25 via-[#141417] to-[#D4AF37]/20">
            <Crown size={20} weight="duotone" className="text-[#EAB308]" />
          </div>
          <div className="leading-none">
            <span className="bg-gradient-to-r from-[#E2E8F0] via-[#FDE68A] to-[#D4AF37] bg-clip-text text-base font-black tracking-tight text-transparent sm:text-lg">
              RANKFLIX
            </span>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#94A3B8]">
              SSC • RRB • PCS
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {progress.isPro && (
  <button
    type="button"
    onClick={onOpenPro}
    className="flex h-10 items-center gap-1 rounded-xl border border-[#10B981]/45 bg-[#10B981]/15 px-2.5 text-[11px] font-black uppercase tracking-wider text-[#10B981]"
  >
    <Crown size={14} weight="fill" />
    <span>PRO</span>
  </button>
)}


          <div className="hidden h-10 items-center gap-1 rounded-xl border border-[#F97316]/30 bg-[#141417] px-2.5 text-xs font-extrabold text-[#F97316] sm:flex">
            <Flame size={16} weight="fill" />
            <span>{progress.streak}</span>
          </div>

          <button
            type="button"
            onClick={onOpenPro}
            className="flex h-10 items-center gap-1 rounded-xl border border-[#EF4444]/35 bg-[#141417] px-2.5 text-xs font-extrabold text-[#E2E8F0]"
          >
            <Heart size={16} weight="fill" className="text-[#EF4444]" />
            <span>
              {progress.isPro ? "∞" : `${progress.hearts}/${MAX_HEARTS}`}
            </span>
          </button>

          <div className="hidden h-10 items-center gap-1 rounded-xl border border-[#EAB308]/35 bg-[#141417] px-2.5 text-xs font-extrabold text-[#EAB308] sm:flex">
            <Sparkle size={16} weight="fill" />
            <span>{progress.xp}</span>
          </div>

          <Link
            href="/refer"
            aria-label="Refer & Earn ₹25"
            className="flex h-10 items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#141417] px-2.5 text-xs font-extrabold text-[#EAB308] transition-colors hover:border-[#EAB308]"
          >
            <Gift size={16} weight="duotone" />
            <span className="hidden md:inline">Refer ₹25</span>
          </Link>

          <Link
            href="/admin"
            aria-label="Admin CMS"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#141417] text-[#94A3B8] transition-colors hover:border-[#EAB308]/50 hover:text-[#EAB308]"
          >
            <GearSix size={17} weight="duotone" />
          </Link>

          <SoundToggle compact />

          <Show when="signed-out">
            <Link
              href="/sign-in"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EAB308] px-3 text-xs font-black text-[#09090B] shadow-md transition-all hover:brightness-110 active:scale-95"
            >
              <SignIn size={15} weight="bold" />
              <span>Sign In</span>
            </Link>
          </Show>

          <Show when="signed-in">
            <div className="flex h-10 items-center justify-center rounded-xl border border-[#D4AF37]/45 bg-[#141417] px-1.5">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "h-7 w-7",
                  },
                }}
              />
            </div>
          </Show>
        </div>
      </div>
    </header>
  );
}