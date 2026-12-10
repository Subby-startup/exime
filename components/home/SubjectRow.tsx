"use client";

import React, { useState } from "react";
import { CaretRight } from "@phosphor-icons/react";
import type { ExamSubject, ExamTopic } from "@/data/catalog";
import { TopicCard } from "./TopicCard";

export function SubjectRow({
  subject,
  completedLessons,
  isProUser,
  onLockedClick,
}: {
  subject: ExamSubject;
  completedLessons: string[];
  isProUser: boolean;
  onLockedClick: (t: ExamTopic) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="mx-auto w-full max-w-7xl space-y-3 px-4 sm:px-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="bg-gradient-to-r from-[#E2E8F0] via-[#FDE68A] to-[#D4AF37] bg-clip-text text-lg font-black tracking-tight text-transparent sm:text-xl">
            {subject.name}
          </h2>
          <p className="text-xs text-[#94A3B8]">{subject.tagline}</p>
        </div>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex items-center gap-0.5 text-xs font-extrabold text-[#F97316] hover:text-orange-400"
        >
          <span>{expanded ? "Row View" : "View All"}</span>
          <CaretRight size={14} weight="bold" />
        </button>
      </div>

      {expanded ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subject.topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              completedLessons={completedLessons}
              isProUser={isProUser}
              onLockedClick={onLockedClick}
            />
          ))}
        </div>
      ) : (
        <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2">
          {subject.topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              completedLessons={completedLessons}
              isProUser={isProUser}
              onLockedClick={onLockedClick}
            />
          ))}
        </div>
      )}
    </section>
  );
}
