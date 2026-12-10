"use client";

import React, { useEffect, useState } from "react";
import { SpeakerHigh, SpeakerSlash } from "@phosphor-icons/react";
import { soundEngine } from "@/lib/soundEngine";

export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(soundEngine.isMuted());
  }, []);

  return (
    <button
      type="button"
      onClick={() => setMuted(soundEngine.toggleMute())}
      aria-label={muted ? "Unmute meme audio" : "Mute meme audio"}
      className={`inline-flex ${
        compact ? "h-10 min-w-[40px] px-2.5" : "h-11 min-w-[44px] px-3"
      } items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-all active:scale-95 ${
        muted
          ? "border-white/10 bg-[#141417] text-[#94A3B8]"
          : "border-[#F97316]/40 bg-[#F97316]/15 text-[#F97316]"
      }`}
    >
      {muted ? (
        <SpeakerSlash size={16} weight="duotone" />
      ) : (
        <SpeakerHigh size={16} weight="duotone" />
      )}
      <span className="hidden sm:inline">{muted ? "Muted" : "SFX"}</span>
    </button>
  );
}
