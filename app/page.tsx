"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { type ExamTopic } from "@/data/catalog";
import {
  loadProgress,
  MAX_HEARTS,
  saveProgress,
  syncProgressWithCloud,
  type LocalProgress,
} from "@/lib/progressStore";
import {
  fetchSiteConfig,
  getDefaultSiteConfig,
  mergeCatalogWithOverrides,
  type SiteConfigState,
} from "@/lib/siteConfigStore";
import { soundEngine } from "@/lib/soundEngine";
import { TopHeader } from "@/components/home/TopHeader";
import { HeroBanner } from "@/components/home/HeroBanner";
import { SubjectRow } from "@/components/home/SubjectRow";
import { ProUpgradeModal } from "@/components/payments/ProUpgradeModal";

export default function HomePage() {
  const { isLoaded, isSignedIn } = useAuth();
  const [progress, setProgress] = useState<LocalProgress>(() => loadProgress());
  const [siteConfig, setSiteConfig] = useState<SiteConfigState>(() =>
    getDefaultSiteConfig()
  );
  const [showPro, setShowPro] = useState(false);
  const [lockedTitle, setLockedTitle] = useState<string | null>(null);

  useEffect(() => {
    fetchSiteConfig().then(setSiteConfig);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    syncProgressWithCloud(Boolean(isSignedIn)).then(setProgress);
  }, [isLoaded, isSignedIn]);

  const subjects = mergeCatalogWithOverrides(siteConfig.topicOverrides);

  const handleLockedClick = (topic: ExamTopic) => {
    soundEngine.unlock();
    soundEngine.playTick();
    setLockedTitle(topic.title);
    setShowPro(true);
  };

  const handleProSuccess = (proActivatedAt?: string) => {
    const next: LocalProgress = {
      ...progress,
      isPro: true,
      proActivatedAt: proActivatedAt || new Date().toISOString(),
      hearts: MAX_HEARTS,
    };
    setProgress(next);
    saveProgress(next);
    syncProgressWithCloud(Boolean(isSignedIn)).then(setProgress);
  };

  return (
    <div className="min-h-[100dvh] bg-[#09090B] pb-16">
      <TopHeader
        progress={progress}
        onOpenPro={() => {
          setLockedTitle(null);
          setShowPro(true);
        }}
      />

      <main className="space-y-8">
        <HeroBanner
          slides={siteConfig.heroSlides}
          onOpenProModal={() => {
            setLockedTitle(null);
            setShowPro(true);
          }}
        />

        {subjects.map((subject) => (
          <SubjectRow
            key={subject.id}
            subject={subject}
            completedLessons={progress.completedLessons}
            isProUser={progress.isPro}
            onLockedClick={handleLockedClick}
          />
        ))}
      </main>

      <ProUpgradeModal
        open={showPro}
        isPro={progress.isPro}
        proActivatedAt={progress.proActivatedAt}
        lockedTitle={lockedTitle}
        onClose={() => setShowPro(false)}
        onSuccess={handleProSuccess}
      />
    </div>
  );
}