"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bomb,
  BookOpenText,
  Briefcase,
  Calculator,
  CheckCircle,
  Compass,
  Crown,
  Gavel,
  Lock,
  MusicNotes,
  PlayCircle,
  Scales,
  Scroll,
  Sparkle,
  Vault,
} from "@phosphor-icons/react";
import type { EmblemName, ExamTopic } from "@/data/catalog";

function TopicEmblem({ name }: { name: EmblemName }) {
  const cls = "text-[#EAB308]";
  switch (name) {
    case "gavel": return <Gavel size={30} weight="duotone" className={cls} />;
    case "scroll": return <Scroll size={30} weight="duotone" className={cls} />;
    case "bomb": return <Bomb size={30} weight="duotone" className={cls} />;
    case "vault": return <Vault size={30} weight="duotone" className={cls} />;
    case "briefcase": return <Briefcase size={30} weight="duotone" className={cls} />;
    case "sparkle": return <Sparkle size={30} weight="duotone" className={cls} />;
    case "music": return <MusicNotes size={30} weight="duotone" className={cls} />;
    case "crown": return <Crown size={30} weight="duotone" className={cls} />;
    case "calculator": return <Calculator size={30} weight="duotone" className={cls} />;
    case "compass": return <Compass size={30} weight="duotone" className={cls} />;
    case "scales": return <Scales size={30} weight="duotone" className={cls} />;
    default: return <BookOpenText size={30} weight="duotone" className={cls} />;
  }
}

export function TopicCard({
  topic,
  completedLessons,
  isProUser,
  onLockedClick,
}: {
  topic: ExamTopic;
  completedLessons: string[];
  isProUser: boolean;
  onLockedClick: (t: ExamTopic) => void;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const done = completedLessons.includes(topic.id);
  const pct = done ? 100 : 0;
  const isPaymentLocked = topic.isPro && !isProUser;
  const isComingSoonOnly = Boolean(topic.comingSoon) && !isPaymentLocked;
  const showPoster = Boolean(topic.imageUrl) && failedUrl !== topic.imageUrl;

  const inner = (
    <div
      className={`group relative flex aspect-[16/10] w-[252px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-br p-4 text-left shadow-xl transition-all hover:-translate-y-0.5 hover:border-[#F97316]/50 active:scale-[0.98] sm:w-[276px] ${topic.gradient}`}
    >
      {showPoster && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={topic.imageUrl}
            alt={topic.title}
            onError={() => setFailedUrl(topic.imageUrl)}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090B] via-[#09090B]/65 to-[#09090B]/20" />
        </>
      )}

      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-[#09090B]/75 backdrop-blur-sm">
          <TopicEmblem name={topic.emblem} />
        </div>

        {topic.isPro ? (
          isProUser ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#09090B]">
              <CheckCircle size={12} weight="fill" />
              UNLOCKED
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#EAB308] to-[#D4AF37] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#09090B]">
              <Crown size={12} weight="fill" />
              PRO
            </span>
          )
        ) : (
          <span className="rounded-full border border-[#F97316]/40 bg-[#09090B]/75 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F97316] backdrop-blur-sm">
            {topic.modeBadge}
          </span>
        )}
      </div>

      <div className="relative z-10 space-y-2">
        <div>
          <h3 className="line-clamp-1 text-sm font-extrabold text-[#E2E8F0] sm:text-base">
            {topic.title}
          </h3>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#94A3B8]">
            {topic.subtitle}
          </p>
        </div>

        <div className="flex items-center justify-between text-[11px] font-semibold">
          {isPaymentLocked ? (
            <span className="inline-flex items-center gap-1 text-[#94A3B8]">
              <Lock size={13} weight="duotone" className="text-[#EAB308]" />
              Unlock with Pro
            </span>
          ) : isComingSoonOnly ? (
            <span className="inline-flex items-center gap-1 text-[#10B981]">
              <CheckCircle size={13} weight="fill" />
              Pro Unlocked • Coming Soon
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[#E2E8F0]">
              <PlayCircle size={15} weight="fill" className="text-[#F97316]" />
              {topic.questionCount} PYQs • +{topic.xpReward} XP
            </span>
          )}
          {!isPaymentLocked && !isComingSoonOnly && (
            <span className="text-[#EAB308]">{pct}%</span>
          )}
        </div>

        {!isPaymentLocked && !isComingSoonOnly && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#EAB308]"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );

  if (isPaymentLocked) {
    return (
      <button type="button" onClick={() => onLockedClick(topic)} className="shrink-0 snap-start">
        {inner}
      </button>
    );
  }

  return (
    <Link href={`/play/${topic.id}`} className="shrink-0 snap-start">
      {inner}
    </Link>
  );
}