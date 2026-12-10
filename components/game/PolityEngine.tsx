"use client";

import React, { useMemo, useState } from "react";
import { motion, type PanInfo } from "framer-motion";
import { Check, CheckCircle, XCircle } from "@phosphor-icons/react";
import type { PolityQuestion } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface PolityEngineProps {
  question: PolityQuestion;
  disabled: boolean;
  onPartialReaction: (mood: "happy" | "sad") => void;
  onAnswer: (isCorrect: boolean, explanation: string) => void;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = seedStr.split("").reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 7);
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function PolityEngine({
  question,
  disabled,
  onPartialReaction,
  onAnswer,
}: PolityEngineProps) {
  // Fill-blank state
  const [fillSelected, setFillSelected] = useState<string | null>(null);

  // Pair-match state
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [selectedRight, setSelectedRight] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatch, setMismatch] = useState<{ left: string; right: string } | null>(null);
  const [pairMistakes, setPairMistakes] = useState<number>(0);

  // Rapid-swipe state
  const [dragX, setDragX] = useState<number>(0);

  const shuffledRight = useMemo(() => {
    if (question.type !== "pair-match") return [];
    return deterministicShuffle(question.pairs, `${question.id}-right`);
  }, [question]);

  if (question.type === "fill-blank") {
    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <span className="inline-block rounded-full border border-[#D4AF37]/35 bg-[#EAB308]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308]">
            {question.examTag}
          </span>
          <h2 className="text-base font-bold text-[#E2E8F0]">{question.prompt}</h2>
        </div>

        <div className="rounded-2xl border border-white/12 bg-[#141417] p-5 text-base font-semibold leading-relaxed text-[#E2E8F0]">
          {question.sentenceBefore}
          <button
            type="button"
            disabled={disabled || !fillSelected}
            onClick={() => setFillSelected(null)}
            className={`mx-1 inline-flex min-w-[72px] items-center justify-center rounded-xl border-2 px-3 py-0.5 text-sm font-black transition-all ${
              fillSelected
                ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                : "border-dashed border-white/25 bg-[#09090B] text-[#94A3B8]"
            }`}
          >
            {fillSelected ?? "____"}
          </button>
          {question.sentenceAfter}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {question.options.map((opt) => {
            const active = fillSelected === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={disabled}
                onClick={() => {
                  soundEngine.unlock();
                  soundEngine.playTick();
                  setFillSelected(active ? null : opt);
                }}
                className={`min-h-[52px] rounded-2xl border px-4 text-sm font-extrabold transition-all active:scale-95 ${
                  active
                    ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                    : "border-white/12 bg-[#141417] text-[#E2E8F0] hover:border-white/30"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          disabled={disabled || !fillSelected}
          onClick={() =>
            onAnswer(fillSelected === question.answer, question.explanation)
          }
          className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[#F97316] text-sm font-black text-[#09090B] shadow-lg shadow-orange-500/20 transition-all enabled:hover:bg-orange-400 enabled:active:scale-95 disabled:opacity-40"
        >
          Check Answer
        </button>
      </div>
    );
  }

  if (question.type === "rapid-swipe") {
    const handleChoice = (choice: boolean) => {
      if (disabled) return;
      soundEngine.unlock();
      onAnswer(choice === question.isTrue, question.explanation);
    };

    const handleDragEnd = (
      _e: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
    ) => {
      setDragX(0);
      if (info.offset.x > 80) handleChoice(true);
      else if (info.offset.x < -80) handleChoice(false);
    };

    return (
      <div className="space-y-4">
        <div className="space-y-1.5">
          <span className="inline-block rounded-full border border-[#D4AF37]/35 bg-[#EAB308]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308]">
            {question.examTag}
          </span>
          <h2 className="text-base font-bold text-[#E2E8F0]">{question.prompt}</h2>
        </div>

        <motion.div
          drag={disabled ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.45}
          onDrag={(_, info) => setDragX(info.offset.x)}
          onDragEnd={handleDragEnd}
          animate={{ rotate: Math.max(-10, Math.min(10, dragX / 15)) }}
          className="relative cursor-grab rounded-3xl border border-white/15 bg-gradient-to-br from-[#1b1714] via-[#141417] to-[#09090B] p-6 shadow-2xl active:cursor-grabbing"
        >
          <div className="mb-3 flex items-center justify-between text-[11px] font-black uppercase tracking-widest">
            <span
              className="rounded-lg border border-[#EF4444]/60 bg-[#EF4444]/15 px-2.5 py-0.5 text-[#EF4444] transition-opacity"
              style={{ opacity: dragX < -15 ? Math.min(1, -dragX / 80) : 0.2 }}
            >
              ← FALSE
            </span>
            <span
              className="rounded-lg border border-[#10B981]/60 bg-[#10B981]/15 px-2.5 py-0.5 text-[#10B981] transition-opacity"
              style={{ opacity: dragX > 15 ? Math.min(1, dragX / 80) : 0.2 }}
            >
              TRUE →
            </span>
          </div>
          <p className="text-center text-base font-bold leading-relaxed text-[#E2E8F0] sm:text-lg">
            &ldquo;{question.statement}&rdquo;
          </p>
        </motion.div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleChoice(false)}
            className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/15 text-sm font-black text-[#EF4444] transition-all active:scale-95 disabled:opacity-40"
          >
            <XCircle size={20} weight="fill" />
            <span>FALSE</span>
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => handleChoice(true)}
            className="flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-[#10B981]/50 bg-[#10B981]/15 text-sm font-black text-[#10B981] transition-all active:scale-95 disabled:opacity-40"
          >
            <CheckCircle size={20} weight="fill" />
            <span>TRUE</span>
          </button>
        </div>
      </div>
    );
  }

  // Pair-match mode
  const evaluatePair = (lId: string, rId: string) => {
    if (lId === rId) {
      const next = [...matchedIds, lId];
      setMatchedIds(next);
      setSelectedLeft(null);
      setSelectedRight(null);
      soundEngine.playTick();
      onPartialReaction("happy");
      if (next.length === question.pairs.length) {
        onAnswer(pairMistakes === 0, question.explanation);
      }
    } else {
      setPairMistakes((m) => m + 1);
      setMismatch({ left: lId, right: rId });
      soundEngine.play("wrong");
      onPartialReaction("sad");
      window.setTimeout(() => {
        setMismatch(null);
        setSelectedLeft(null);
        setSelectedRight(null);
      }, 420);
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-block rounded-full border border-[#D4AF37]/35 bg-[#EAB308]/10 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#EAB308]">
          {question.examTag}
        </span>
        <span className="text-xs font-extrabold text-[#F97316]">
          {matchedIds.length}/{question.pairs.length} matched
        </span>
      </div>
      <h2 className="text-base font-bold text-[#E2E8F0]">{question.prompt}</h2>

      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-2">
          {question.pairs.map((p) => {
            const done = matchedIds.includes(p.id);
            const err = mismatch?.left === p.id;
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={disabled || done || Boolean(mismatch)}
                onClick={() => {
                  soundEngine.unlock();
                  const nextL = active ? null : p.id;
                  setSelectedLeft(nextL);
                  if (nextL && selectedRight) evaluatePair(nextL, selectedRight);
                }}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-2xl border px-3 text-left text-xs font-bold transition-all sm:text-sm ${
                  done
                    ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                    : err
                    ? "border-[#EF4444] bg-[#EF4444]/20 text-red-200"
                    : active
                    ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                    : "border-white/12 bg-[#141417] text-[#E2E8F0]"
                }`}
              >
                <span>{p.left}</span>
                {done && <Check size={15} weight="bold" />}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          {shuffledRight.map((p) => {
            const done = matchedIds.includes(p.id);
            const err = mismatch?.right === p.id;
            const active = selectedRight === p.id;
            return (
              <button
                key={p.id}
                type="button"
                disabled={disabled || done || Boolean(mismatch)}
                onClick={() => {
                  soundEngine.unlock();
                  const nextR = active ? null : p.id;
                  setSelectedRight(nextR);
                  if (selectedLeft && nextR) evaluatePair(selectedLeft, nextR);
                }}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-2xl border px-3 text-left text-xs font-bold transition-all sm:text-sm ${
                  done
                    ? "border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981]"
                    : err
                    ? "border-[#EF4444] bg-[#EF4444]/20 text-red-200"
                    : active
                    ? "border-[#F97316] bg-[#F97316]/20 text-[#F97316]"
                    : "border-white/12 bg-[#141417] text-[#E2E8F0]"
                }`}
              >
                <span>{p.right}</span>
                {done && <Check size={15} weight="bold" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
