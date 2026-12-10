import React from "react";
import Link from "next/link";
import { ArrowLeft, WarningCircle } from "@phosphor-icons/react/ssr";
import { findTopicById } from "@/data/catalog";
import { GameShell } from "@/components/game/GameShell";

export default async function PlayTopicPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;
  const found = findTopicById(topicId);

  if (!found || !found.topic.data) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#09090B] px-4 text-center">
        <WarningCircle size={42} weight="duotone" className="text-[#F97316]" />
        <h1 className="mt-3 text-xl font-black text-[#E2E8F0]">
          Topic Not Available Yet
        </h1>
        <p className="mt-1 text-xs text-[#94A3B8]">
          This Pro vault is coming soon. Pick any playable drill from Home.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[#F97316] px-5 text-sm font-black text-[#09090B]"
        >
          <ArrowLeft size={16} weight="bold" />
          <span>Back to Home</span>
        </Link>
      </div>
    );
  }

  return <GameShell topic={found.topic} />;
}
