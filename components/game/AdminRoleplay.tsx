"use client";

import React, { useState } from "react";
import { Briefcase, CheckCircle, SealCheck } from "@phosphor-icons/react";
import type { AdminRoleplayQuestion } from "@/data/catalog";
import { soundEngine } from "@/lib/soundEngine";

interface AdminRoleplayProps {
  question: AdminRoleplayQuestion;
  disabled: boolean;
  onAnswer: (
    isCorrect: boolean,
    explanation: string,
    customMascotLine?: string
  ) => void;
}

export function AdminRoleplay({
  question,
  disabled,
  onAnswer,
}: AdminRoleplayProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleConfirm = () => {
    if (!selectedId || disabled) return;
    soundEngine.unlock();
    const isCorrect = selectedId === question.correctOptionId;
    onAnswer(
      isCorrect,
      question.examLogic,
      isCorrect ? question.mascotReaction : undefined
    );
  };

  return (
    <div className="space-y-3.5">
      {/* Official DM Case File */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#1b1915] via-[#141417] to-[#09090B] p-4 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAB308]/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#EAB308]">
            <Briefcase size={12} weight="fill" />
            {question.questionType}
          </span>
          <span className="text-[10px] font-bold text-[#94A3B8]">
            {question.examTag}
          </span>
        </div>

        <h2 className="mt-2 text-sm font-black uppercase tracking-wide text-[#F97316]">
          Case File: {question.caseTitle}
        </h2>
        <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#E2E8F0]">
          &ldquo;{question.statement}&rdquo;
        </p>
      </div>

      {/* Administrative Decision Options */}
      <div className="space-y-2">
        {question.options.map((opt) => {
          const active = selectedId === opt.id;
          const isRight = disabled && opt.id === question.correctOptionId;
          const isWrongPicked = disabled && active && opt.id !== question.correctOptionId;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                soundEngine.unlock();
                soundEngine.playTick();
                setSelectedId(opt.id);
              }}
              className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.99] ${
                isRight
                  ? "border-[#10B981] bg-[#10B981]/15 text-emerald-100"
                  : isWrongPicked
                  ? "border-[#EF4444] bg-[#EF4444]/15 text-red-100"
                  : active
                  ? "border-[#F97316] bg-[#F97316]/15 text-[#E2E8F0]"
                  : "border-white/12 bg-[#141417] text-[#E2E8F0] hover:border-white/25"
              }`}
            >
              <div
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-black uppercase ${
                  active
                    ? "border-[#F97316] bg-[#F97316] text-[#09090B]"
                    : "border-white/20 bg-[#09090B] text-[#94A3B8]"
                }`}
              >
                {active ? <CheckCircle size={15} weight="fill" /> : opt.id}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold leading-snug sm:text-sm">
                  {opt.label}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={disabled || !selectedId}
        onClick={handleConfirm}
        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F97316] text-sm font-black text-[#09090B] shadow-lg shadow-orange-500/20 transition-all enabled:hover:bg-orange-400 enabled:active:scale-95 disabled:opacity-40"
      >
        <SealCheck size={18} weight="fill" />
        <span>Sign Official Order</span>
      </button>
    </div>
  );
}
