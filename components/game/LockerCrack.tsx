"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Backspace, Key, LockKey, LockKeyOpen } from "@phosphor-icons/react";
import type { LockerCrackQuestion } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface LockerCrackProps {
  question: LockerCrackQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean, explanation: string) => void;
}

export function LockerCrack({
  question,
  disabled,
  onAnswer,
}: LockerCrackProps) {
  const [entered, setEntered] = useState<string>("");
  const [unlocked, setUnlocked] = useState<boolean>(false);

  // Build a sleek 12-letter metallic dial containing all answer letters + plausible decoys
  const dialLetters = useMemo(() => {
    const set = new Set<string>(question.answerCode.split(""));
    const extras = "ABCDEFGHJKLMNPQRSTVWXYZ";
    let idx = question.id.charCodeAt(question.id.length - 1);
    while (set.size < 12) {
      set.add(extras[idx % extras.length]);
      idx += 5;
    }
    return Array.from(set).sort();
  }, [question]);

  const handleLetter = (ch: string) => {
    if (disabled || entered.length >= question.answerCode.length) return;
    soundEngine.unlock();
    soundEngine.play("lock-click");
    setEntered((prev) => prev + ch);
  };

  const handleUnlock = () => {
    if (disabled || entered.length !== question.answerCode.length) return;
    const isCorrect = entered === question.answerCode;
    if (isCorrect) {
      setUnlocked(true);
      soundEngine.play("lock-open");
      onAnswer(true, `${question.patternRule} — ${question.explanation}`);
    } else {
      onAnswer(
        false,
        `Vault stayed locked (${entered} ≠ ${question.answerCode}). ${question.explanation}`
      );
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Pinned Worked Example */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#D4AF37]/35 bg-[#EAB308]/10 px-4 py-2.5">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#EAB308]">
            Pinned Pattern Example
          </p>
          <p className="font-mono text-base font-black tracking-wider text-[#E2E8F0]">
            {question.exampleIn}{" "}
            <span className="text-[#F97316]">→</span>{" "}
            <span className="text-[#EAB308]">{question.exampleOut}</span>
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-[#09090B]/70 px-2.5 py-1 text-[10px] font-extrabold text-[#94A3B8]">
          {question.examTag}
        </span>
      </div>

      {/* Metallic Vault Door */}
      <motion.div
        animate={
          unlocked
            ? { scale: [1, 1.03, 1], borderColor: "#10B981" }
            : {}
        }
        className={`relative overflow-hidden rounded-3xl border p-4 text-center shadow-2xl transition-all ${
          unlocked
            ? "border-[#10B981] bg-gradient-to-br from-[#10B981]/25 via-[#1a1610] to-[#09090B]"
            : "border-white/15 bg-gradient-to-br from-[#1f1f24] via-[#141417] to-[#09090B]"
        }`}
      >
        <div className="mx-auto mb-2 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-[#09090B]">
          {unlocked ? (
            <LockKeyOpen size={24} weight="duotone" className="text-[#10B981]" />
          ) : (
            <LockKey size={24} weight="duotone" className="text-[#F97316]" />
          )}
        </div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">
          Decode Target Word
        </p>
        <p className="mt-0.5 font-mono text-2xl font-black tracking-[0.22em] text-[#E2E8F0]">
          {question.targetWord}
        </p>

        {/* Interactive Letter Slots */}
        <div className="mt-3 flex items-center justify-center gap-2">
          {question.answerCode.split("").map((_, i) => (
            <div
              key={i}
              className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 font-mono text-xl font-black transition-all ${
                entered[i]
                  ? unlocked
                    ? "border-[#10B981] bg-[#10B981]/20 text-[#10B981]"
                    : "border-[#F97316] bg-[#F97316]/15 text-[#F97316]"
                  : "border-white/15 bg-[#09090B] text-white/20"
              }`}
            >
              {entered[i] ?? "•"}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Custom Metallic Alphabet Dial */}
      <div className="grid grid-cols-6 gap-2">
        {dialLetters.map((ch) => (
          <button
            key={ch}
            type="button"
            disabled={disabled || entered.length >= question.answerCode.length}
            onClick={() => handleLetter(ch)}
            className="flex min-h-[46px] items-center justify-center rounded-xl border border-white/12 bg-[#141417] font-mono text-base font-black text-[#E2E8F0] transition-all hover:border-[#EAB308]/60 active:scale-95 disabled:opacity-40"
          >
            {ch}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <button
          type="button"
          disabled={disabled || !entered}
          onClick={() => {
            soundEngine.play("lock-click");
            setEntered((prev) => prev.slice(0, -1));
          }}
          className="flex min-h-[48px] items-center justify-center gap-1 rounded-2xl border border-white/12 bg-[#141417] text-xs font-extrabold text-[#94A3B8] active:scale-95 disabled:opacity-40"
        >
          <Backspace size={16} />
          DEL
        </button>

        <button
          type="button"
          disabled={disabled || entered.length !== question.answerCode.length}
          onClick={handleUnlock}
          className="col-span-2 flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#F97316] text-sm font-black text-[#09090B] shadow-lg shadow-orange-500/20 active:scale-95 disabled:opacity-40"
        >
          <Key size={18} weight="fill" />
          <span>Crack Vault Code</span>
        </button>
      </div>
    </div>
  );
}
