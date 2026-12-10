"use client";

import React, { useState } from "react";
import { Sparkle } from "@phosphor-icons/react";
import type { VisualIdiomQuestion } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface VisualIdiomProps {
  question: VisualIdiomQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean, explanation: string) => void;
}

function LiteralIdiomSvg({ slug }: { slug: string }) {
  if (slug === "hit-the-nail-on-the-head") {
    return (
      <svg viewBox="0 0 220 116" className="h-full w-full">
        <rect width="220" height="116" fill="#181310" />
        <rect x="30" y="92" width="160" height="14" rx="4" fill="#52525b" />
        <rect x="104" y="62" width="12" height="32" rx="2" fill="#E2E8F0" />
        <rect x="94" y="56" width="32" height="8" rx="3" fill="#EAB308" />
        <g transform="rotate(-28 135 45)">
          <rect x="108" y="34" width="60" height="10" rx="4" fill="#92400e" />
          <rect x="92" y="24" width="28" height="28" rx="5" fill="#F97316" stroke="#EAB308" strokeWidth="2" />
        </g>
        <path d="M84 44 L76 38 M88 52 L78 52 M136 44 L144 38" stroke="#EAB308" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (slug === "burn-the-midnight-oil") {
    return (
      <svg viewBox="0 0 220 116" className="h-full w-full">
        <rect width="220" height="116" fill="#0d111a" />
        <circle cx="176" cy="28" r="14" fill="#EAB308" fillOpacity="0.2" stroke="#EAB308" strokeWidth="2" />
        <text x="176" y="32" textAnchor="middle" fill="#EAB308" fontSize="9" fontWeight="bold">12:00</text>
        <path d="M90 88 Q110 100 130 88 L124 72 L96 72 Z" fill="#D4AF37" stroke="#F97316" strokeWidth="2" />
        <path d="M110 34 Q124 54 110 68 Q96 54 110 34 Z" fill="#F97316" />
        <path d="M110 44 Q118 56 110 64 Q102 56 110 44 Z" fill="#FDE68A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 116" className="h-full w-full">
      <rect width="220" height="116" fill="#191214" />
      <rect x="64" y="42" width="76" height="32" rx="6" fill="#D4AF37" stroke="#EAB308" strokeWidth="2" />
      <path d="M140 42 Q166 44 166 58 Q166 72 140 74 Z" fill="#F97316" />
      <path d="M86 30 L94 42 L102 30 M112 30 L120 42 L128 30" stroke="#E2E8F0" strokeWidth="3" fill="none" />
      <path d="M86 86 L94 74 L102 86 M112 86 L120 74 L128 86" stroke="#E2E8F0" strokeWidth="3" fill="none" />
    </svg>
  );
}

export function VisualIdiom({
  question,
  disabled,
  onAnswer,
}: VisualIdiomProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const handleSelect = (opt: string) => {
    if (disabled) return;
    soundEngine.unlock();
    soundEngine.playTick();
    setSelected(opt);
    const isCorrect = opt === question.correctAnswer;
    onAnswer(isCorrect, `Memory Hook: ${question.memoryHook}`);
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/35 bg-[#EAB308]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308]">
          <Sparkle size={12} weight="fill" />
          {question.examTag}
        </span>
        <span className="text-[10px] font-black uppercase tracking-wider text-[#F97316]">
          {question.subMode === "idiom" ? "Visual Idiom" : "Vocab Sprint"}
        </span>
      </div>

      {/* Visual Idiom Card OR Big Vocab Card */}
      {question.subMode === "idiom" ? (
        <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#141417]">
          <div className="h-[118px] w-full bg-[#09090B]">
            {question.imagePath && !imgFailed ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={question.imagePath}
                alt={question.idiomOrWord}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <LiteralIdiomSvg slug={question.slug} />
            )}
          </div>
          <div className="border-t border-white/10 p-3.5 text-center">
            <h2 className="text-lg font-black text-[#E2E8F0]">
              &ldquo;{question.idiomOrWord}&rdquo;
            </h2>
            {question.literalSceneHint && (
              <p className="mt-0.5 text-[11px] text-[#94A3B8]">
                {question.literalSceneHint}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#F97316]/35 bg-gradient-to-br from-[#201610] via-[#141417] to-[#09090B] p-6 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">
            {question.prompt}
          </p>
          <h2 className="mt-2 font-mono text-3xl font-black tracking-wider text-[#EAB308]">
            {question.idiomOrWord}
          </h2>
        </div>
      )}

      {question.subMode === "idiom" && (
        <p className="text-xs font-bold text-[#94A3B8]">{question.prompt}</p>
      )}

      {/* Answer Options */}
      <div
        className={
          question.subMode === "vocab" ? "grid grid-cols-2 gap-2.5" : "space-y-2"
        }
      >
        {question.options.map((opt) => {
          const picked = selected === opt;
          const isRight = disabled && opt === question.correctAnswer;
          const isWrongPicked = disabled && picked && opt !== question.correctAnswer;
          return (
            <button
              key={opt}
              type="button"
              disabled={disabled}
              onClick={() => handleSelect(opt)}
              className={`flex min-h-[50px] w-full items-center justify-center rounded-2xl border px-4 py-2.5 text-center text-xs font-bold transition-all active:scale-[0.98] sm:text-sm ${
                isRight
                  ? "border-[#10B981] bg-[#10B981]/20 text-[#10B981]"
                  : isWrongPicked
                  ? "border-[#EF4444] bg-[#EF4444]/20 text-red-200"
                  : picked
                  ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                  : "border-white/12 bg-[#141417] text-[#E2E8F0] hover:border-white/25"
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
