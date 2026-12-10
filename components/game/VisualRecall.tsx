"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { CaretDown, CaretUp, FilmStrip, Sparkle, YoutubeLogo } from "@phosphor-icons/react";
import type { VisualRecallQuestion } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface VisualRecallProps {
  question: VisualRecallQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean, explanation: string) => void;
}

function StylizedCultureSvg({ slug }: { slug: string }) {
  if (slug === "kathakali") {
    return (
      <svg viewBox="0 0 220 120" className="h-full w-full">
        <defs>
          <radialGradient id="kbg" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#09090B" />
          </radialGradient>
        </defs>
        <rect width="220" height="120" fill="url(#kbg)" />
        <circle cx="110" cy="46" r="30" fill="#D4AF37" stroke="#F97316" strokeWidth="2.5" />
        <path d="M84 44 L110 12 L136 44 Z" fill="#EAB308" stroke="#09090B" strokeWidth="2" />
        <ellipse cx="110" cy="68" rx="22" ry="26" fill="#22c55e" stroke="#E2E8F0" strokeWidth="3" />
        <path d="M98 62 Q103 58 108 62 M112 62 Q117 58 122 62" stroke="#09090B" strokeWidth="2.5" fill="none" />
        <path d="M102 76 Q110 82 118 76" stroke="#E11D48" strokeWidth="3" fill="none" />
      </svg>
    );
  }
  if (slug === "hornbill") {
    return (
      <svg viewBox="0 0 220 120" className="h-full w-full">
        <rect width="220" height="120" fill="#181210" />
        <path d="M95 50 L75 16 L104 42 Z" fill="#E2E8F0" stroke="#F97316" strokeWidth="2" />
        <path d="M125 50 L145 16 L116 42 Z" fill="#E2E8F0" stroke="#F97316" strokeWidth="2" />
        <path d="M85 52 Q110 38 135 52 L130 72 Q110 64 90 72 Z" fill="#E11D48" stroke="#EAB308" strokeWidth="2" />
        <rect x="65" y="82" width="90" height="22" rx="8" fill="#78350f" stroke="#D4AF37" strokeWidth="2" />
        <circle cx="85" cy="93" r="4" fill="#EAB308" />
        <circle cx="110" cy="93" r="4" fill="#F97316" />
        <circle cx="135" cy="93" r="4" fill="#EAB308" />
      </svg>
    );
  }
  if (slug === "ghoomar") {
    return (
      <svg viewBox="0 0 220 120" className="h-full w-full">
        <rect width="220" height="120" fill="#19130f" />
        <circle cx="110" cy="28" r="11" fill="#f5c6a5" />
        <path d="M110 40 L60 105 Q110 116 160 105 Z" fill="#F97316" stroke="#EAB308" strokeWidth="2.5" />
        <path d="M78 82 Q110 92 142 82" stroke="#E2E8F0" strokeWidth="2" strokeDasharray="5 4" fill="none" />
        <path d="M68 96 Q110 106 152 96" stroke="#EAB308" strokeWidth="2.5" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 120" className="h-full w-full">
      <rect width="220" height="120" fill="#1a1310" />
      <circle cx="110" cy="60" r="42" fill="#F97316" fillOpacity="0.16" stroke="#EAB308" strokeWidth="2" />
      <ellipse cx="110" cy="64" rx="34" ry="18" fill="#92400e" stroke="#EAB308" strokeWidth="2.5" />
      <line x1="84" y1="50" x2="84" y2="78" stroke="#E2E8F0" strokeWidth="2" />
      <line x1="136" y1="50" x2="136" y2="78" stroke="#E2E8F0" strokeWidth="2" />
      <path d="M90 50 L130 78 M130 50 L90 78" stroke="#F97316" strokeWidth="2" />
    </svg>
  );
}

export function VisualRecall({
  question,
  disabled,
  onAnswer,
}: VisualRecallProps) {
  const [selectedDance, setSelectedDance] = useState<string | null>(null);
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [showYoutube, setShowYoutube] = useState(false);
  const [showFacts, setShowFacts] = useState(true);

  const handleSubmit = () => {
    if (!selectedDance || !selectedState || disabled) return;
    const isCorrect =
      selectedDance === question.title && selectedState === question.state;
    onAnswer(
      isCorrect,
      `${question.title} belongs to ${question.state}. ${question.factCard.examTip}`
    );
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-block rounded-full border border-[#D4AF37]/35 bg-[#EAB308]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308]">
          {question.examTag}
        </span>
        {question.youtubeId && (
          <button
            type="button"
            onClick={() => setShowYoutube((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#141417] px-2.5 py-1 text-[10px] font-bold text-[#94A3B8] hover:text-[#E2E8F0]"
          >
            {showYoutube ? <FilmStrip size={12} /> : <YoutubeLogo size={12} className="text-[#E11D48]" />}
            <span>{showYoutube ? "Card View" : "Spoiler-Free Clip"}</span>
          </button>
        )}
      </div>

      {/* Visual Stage */}
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#141417]">
        <div className="relative h-[136px] w-full overflow-hidden bg-[#09090B]">
          {showYoutube && question.youtubeId ? (
            <iframe
              title="Culture Clip"
              src={`https://www.youtube.com/embed/${question.youtubeId}?autoplay=0&controls=1&modestbranding=1&rel=0`}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : question.mediaUrl && !mediaFailed ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={question.mediaUrl}
              alt="Cultural visual cue"
              onError={() => setMediaFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <StylizedCultureSvg slug={question.visualSlug} />
          )}
          <span className="absolute left-3 top-2.5 rounded-full bg-[#09090B]/80 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F97316]">
            {question.category}
          </span>
        </div>
        <div className="border-t border-white/10 p-3 text-xs leading-relaxed text-[#E2E8F0]">
          <span className="font-bold text-[#EAB308]">Visual Cue: </span>
          {question.visualCue}
        </div>
      </div>

      {/* Step 1: Dance / Festival */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8]">
          1. Pick the Dance / Festival
        </p>
        <div className="grid grid-cols-2 gap-2">
          {question.danceOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playTick();
                setSelectedDance(opt);
              }}
              className={`min-h-[46px] rounded-xl border px-3 text-xs font-extrabold transition-all active:scale-95 ${
                selectedDance === opt
                  ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                  : "border-white/12 bg-[#141417] text-[#E2E8F0]"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Step 2: State */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#94A3B8]">
          2. Pick the Origin State
        </p>
        <div className="grid grid-cols-2 gap-2">
          {question.stateOptions.map((st) => (
            <button
              key={st}
              type="button"
              disabled={disabled}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playTick();
                setSelectedState(st);
              }}
              className={`min-h-[46px] rounded-xl border px-3 text-xs font-extrabold transition-all active:scale-95 ${
                selectedState === st
                  ? "border-[#EAB308] bg-[#EAB308]/20 text-[#EAB308]"
                  : "border-white/12 bg-[#141417] text-[#E2E8F0]"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {!disabled && (
        <button
          type="button"
          disabled={!selectedDance || !selectedState}
          onClick={handleSubmit}
          className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#F97316] text-sm font-black text-[#09090B] transition-all enabled:hover:bg-orange-400 enabled:active:scale-95 disabled:opacity-40"
        >
          Lock Visual Match
        </button>
      )}

      {/* Expandable Memory Fact Card revealed after answering */}
      {disabled && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-[#141417]"
        >
          <button
            type="button"
            onClick={() => setShowFacts((v) => !v)}
            className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-black uppercase tracking-wider text-[#EAB308]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkle size={14} weight="fill" />
              Memory Fact Card • {question.title} ({question.state})
            </span>
            {showFacts ? <CaretUp size={15} /> : <CaretDown size={15} />}
          </button>
          {showFacts && (
            <div className="space-y-1.5 border-t border-white/10 px-4 py-3 text-xs text-[#E2E8F0]">
              <p><strong className="text-[#94A3B8]">Origin:</strong> {question.factCard.origin}</p>
              <p><strong className="text-[#94A3B8]">Attire &amp; Instruments:</strong> {question.factCard.instrumentsCostume}</p>
              <p><strong className="text-[#94A3B8]">Exponents:</strong> {question.factCard.famousExponents}</p>
              <p className="rounded-lg bg-[#F97316]/15 px-2.5 py-1.5 text-[#F97316]">
                <strong>Exam Tip:</strong> {question.factCard.examTip}
              </p>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
