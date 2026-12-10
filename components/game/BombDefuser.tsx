"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Backspace, Bomb, CheckCircle, Fire, Scissors } from "@phosphor-icons/react";
import type { BombDefuserQuestion } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface BombDefuserProps {
  question: BombDefuserQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean, explanation: string) => void;
}

export function BombDefuser({
  question,
  disabled,
  onAnswer,
}: BombDefuserProps) {
  const [code, setCode] = useState<string>("");
  const [timeLeft, setTimeLeft] = useState<number>(question.timeLimitSec);
  const [status, setStatus] = useState<"armed" | "defused" | "blasted">("armed");

  useEffect(() => {
    if (disabled || status !== "armed") return;
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setStatus("blasted");
          soundEngine.play("bomb-blast");
          onAnswer(
            false,
            `Time's up! Code was ${question.answerCode}. Trick: ${question.shortcutTrick}`
          );
          return 0;
        }
        if (prev <= 6) {
          soundEngine.play("bomb-tick");
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [disabled, status, question, onAnswer]);

  const handleDigit = (d: string) => {
    if (disabled || status !== "armed" || code.length >= 4) return;
    soundEngine.unlock();
    soundEngine.playTick();
    setCode((prev) => prev + d);
  };

  const handleDefuse = () => {
    if (disabled || status !== "armed" || !code) return;
    soundEngine.unlock();
    const isCorrect = code === question.answerCode;
    if (isCorrect) {
      setStatus("defused");
      onAnswer(true, `Defused with ${timeLeft}s left! ${question.shortcutTrick}`);
    } else {
      setStatus("blasted");
      soundEngine.play("bomb-blast");
      onAnswer(
        false,
        `Wrong code (${code}) — correct code was ${question.answerCode}. Trick: ${question.shortcutTrick}`
      );
    }
  };

  const danger = timeLeft <= 5 && status === "armed";

  return (
    <motion.div
      animate={
        status === "blasted"
          ? { x: [0, -10, 10, -8, 8, 0] }
          : { x: 0 }
      }
      transition={{ duration: 0.4 }}
      className="space-y-3"
    >
      {/* Dark Metallic Ticking Bomb Stage */}
      <div
        className={`relative overflow-hidden rounded-3xl border p-4 shadow-2xl transition-colors ${
          status === "defused"
            ? "border-[#10B981] bg-gradient-to-br from-[#10B981]/20 via-[#141417] to-[#09090B]"
            : status === "blasted"
            ? "border-[#EF4444] bg-gradient-to-br from-[#EF4444]/25 via-[#141417] to-[#09090B]"
            : danger
            ? "border-[#EF4444]/80 bg-gradient-to-br from-[#231015] via-[#141417] to-[#09090B]"
            : "border-white/15 bg-gradient-to-br from-[#1d1815] via-[#141417] to-[#09090B]"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F97316]/40 bg-[#09090B]/80 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#F97316]">
            {status === "defused" ? (
              <CheckCircle size={13} weight="fill" className="text-[#10B981]" />
            ) : status === "blasted" ? (
              <Fire size={13} weight="fill" className="text-[#EF4444]" />
            ) : (
              <Bomb size={13} weight="fill" />
            )}
            {question.examTag}
          </span>

          {/* LED Countdown Timer */}
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1 font-mono text-base font-black ${
              status === "defused"
                ? "border-[#10B981]/60 bg-[#10B981]/15 text-[#10B981]"
                : danger || status === "blasted"
                ? "animate-pulse border-[#EF4444] bg-[#EF4444]/20 text-[#EF4444]"
                : "border-[#F97316]/50 bg-[#09090B] text-[#F97316]"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                status === "defused"
                  ? "bg-[#10B981]"
                  : danger
                  ? "bg-[#EF4444]"
                  : "bg-[#F97316]"
              }`}
            />
            00:{String(timeLeft).padStart(2, "0")}
          </div>
        </div>

        {/* Equation */}
        <div className="my-3 text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#94A3B8]">
            Solve to Defuse • {question.hintLabel}
          </p>
          <p className="mt-1 font-mono text-2xl font-black tracking-tight text-[#E2E8F0] sm:text-3xl">
            {question.equation}
          </p>
        </div>

        {/* Blinking Wire + LED Code Display */}
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#09090B] px-4 py-2.5">
          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#94A3B8]">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                status === "defused"
                  ? "bg-[#10B981]"
                  : "animate-ping bg-[#EF4444]"
              }`}
            />
            <span>{status === "defused" ? "WIRE CUT" : "ARMED"}</span>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-2xl font-black tracking-[0.25em] text-[#EAB308]">
            {Array.from({ length: Math.max(3, question.answerCode.length) }).map(
              (_, i) => (
                <span
                  key={i}
                  className={`flex h-10 w-9 items-center justify-center rounded-lg border ${
                    code[i]
                      ? "border-[#F97316] bg-[#F97316]/15 text-[#F97316]"
                      : "border-white/10 bg-[#141417] text-white/20"
                  }`}
                >
                  {code[i] ?? "_"}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Custom Built-In Numeric Keypad (prevents native mobile keyboard pop-up) */}
      <div className="grid grid-cols-3 gap-2">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={disabled || status !== "armed"}
            onClick={() => handleDigit(digit)}
            className="flex min-h-[48px] items-center justify-center rounded-2xl border border-white/12 bg-[#141417] font-mono text-lg font-black text-[#E2E8F0] transition-all hover:border-[#F97316]/50 active:scale-95 disabled:opacity-40"
          >
            {digit}
          </button>
        ))}

        <button
          type="button"
          disabled={disabled || status !== "armed"}
          onClick={() => {
            soundEngine.playTick();
            setCode("");
          }}
          className="flex min-h-[48px] items-center justify-center gap-1 rounded-2xl border border-[#EF4444]/35 bg-[#EF4444]/10 text-xs font-black uppercase text-[#EF4444] active:scale-95 disabled:opacity-40"
        >
          <Backspace size={16} weight="bold" />
          CLR
        </button>

        <button
          type="button"
          disabled={disabled || status !== "armed"}
          onClick={() => handleDigit("0")}
          className="flex min-h-[48px] items-center justify-center rounded-2xl border border-white/12 bg-[#141417] font-mono text-lg font-black text-[#E2E8F0] transition-all hover:border-[#F97316]/50 active:scale-95 disabled:opacity-40"
        >
          0
        </button>

        <button
          type="button"
          disabled={disabled || status !== "armed" || !code}
          onClick={handleDefuse}
          className="flex min-h-[48px] items-center justify-center gap-1 rounded-2xl bg-[#F97316] text-xs font-black uppercase text-[#09090B] shadow-lg shadow-orange-500/20 active:scale-95 disabled:opacity-40"
        >
          <Scissors size={16} weight="bold" />
          DEFUSE
        </button>
      </div>
    </motion.div>
  );
}
