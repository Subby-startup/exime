"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {  useAuth } from "@clerk/nextjs";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle,
  Heart,
  Info,
  Sparkle,
  Trophy,
  X,
  XCircle,
} from "@phosphor-icons/react";
import {
  HEART_RECOVERY_QUESTIONS,
  MODE_INTROS,
  type ExamTopic,
  type PolityQuestion,
} from "@/data/catalog";
import {
  loadProgress,
  MAX_HEARTS,
  persistProgress,
  syncProgressWithCloud,
  type LocalProgress,
} from "@/lib/progressStore";
import { soundEngine } from "@/lib/soundEngine";
import { SoundToggle } from "@/components/ui/SoundToggle";
import { MascotStage, type MascotMood } from "./MascotStage";
import { ModeIntroCard } from "./ModeIntroCard";
import { HeartsModal } from "./HeartsModal";
import { PolityEngine } from "./PolityEngine";
import { VisualRecall } from "./VisualRecall";
import { BombDefuser } from "./BombDefuser";
import { LockerCrack } from "./LockerCrack";
import { AdminRoleplay } from "./AdminRoleplay";
import { VisualIdiom } from "./VisualIdiom";

interface GameShellProps {
  topic: ExamTopic;
}

interface FeedbackState {
  isCorrect: boolean;
  explanation: string;
  requeued?: boolean;
}

export function GameShell({ topic }: GameShellProps) {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const isAuthenticated = Boolean(isSignedIn);
  const [progress, setProgress] = useState<LocalProgress>(() => loadProgress());
  const [showIntro, setShowIntro] = useState<boolean>(false);
  const [index, setIndex] = useState<number>(0);
  const [polityQueue, setPolityQueue] = useState<
    { q: PolityQuestion; isReplay: boolean; key: string }[]
  >(() =>
    topic.data?.mode === "polity-core"
      ? topic.data.items.map((q, i) => ({ q, isReplay: false, key: `${q.id}-${i}` }))
      : []
  );
  const [isRecovery, setIsRecovery] = useState<boolean>(false);
  const [recoveryQueue, setRecoveryQueue] = useState<PolityQuestion[]>([]);
  const [mood, setMood] = useState<MascotMood>("thinking");
  const [reactionTick, setReactionTick] = useState<number>(0);
  const [customLine, setCustomLine] = useState<string | undefined>(undefined);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [completed, setCompleted] = useState<boolean>(false);
  const [showHeartsModal, setShowHeartsModal] = useState<boolean>(false);

  const impatientRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    syncProgressWithCloud(isAuthenticated).then((p) => {
      setProgress(p);
      if (!p.seenIntros[topic.gameMode]) {
        setShowIntro(true);
      }
      if (!topic.heartFree && !p.isPro && p.hearts <= 0) {
        setShowHeartsModal(true);
      }
    });
  }, [topic, isLoaded, isAuthenticated]);

  const totalItems = isRecovery
    ? recoveryQueue.length
    : topic.data?.mode === "polity-core"
    ? polityQueue.length
    : topic.data?.items.length ?? 0;

  const clearTimer = useCallback(() => {
    if (impatientRef.current) {
      window.clearTimeout(impatientRef.current);
      impatientRef.current = null;
    }
  }, []);

  // 10-second inactivity timer (resets every question)
  useEffect(() => {
    clearTimer();
    if (showIntro || completed || feedback || showHeartsModal) return;
    impatientRef.current = window.setTimeout(() => {
      setMood("impatient");
      setReactionTick((t) => t + 1);
      setCustomLine(undefined);
      soundEngine.play("impatient");
    }, 10000);
    return clearTimer;
  }, [index, showIntro, completed, feedback, showHeartsModal, clearTimer]);

  const handleDismissIntro = () => {
    soundEngine.unlock();
    soundEngine.playTick();
    const next: LocalProgress = {
      ...progress,
      seenIntros: { ...progress.seenIntros, [topic.gameMode]: true },
    };
    setProgress(next);
    persistProgress(next, isAuthenticated);
    setShowIntro(false);
  };

  const handleAnswer = useCallback(
    (isCorrect: boolean, explanation: string, overrideLine?: string) => {
      if (feedback) return;
      clearTimer();
      setReactionTick((t) => t + 1);
      setCustomLine(overrideLine);

      let requeued = false;
      if (isCorrect) {
        setMood("happy");
        setCorrectCount((c) => c + 1);
        soundEngine.play("correct");
      } else {
        setMood("sad");
        soundEngine.play("wrong");

        // Re-queue wrong Polity questions at the end of the lesson
        if (!isRecovery && topic.data?.mode === "polity-core") {
          const current = polityQueue[index];
          if (current) {
            requeued = true;
            setPolityQueue((prev) => [
              ...prev,
              {
                q: current.q,
                isReplay: true,
                key: `${current.q.id}-rep-${prev.length}`,
              },
            ]);
          }
        }

        // Deduct 1 Heart on non-heartFree lessons
        const heartsActive = !topic.heartFree && !isRecovery && !progress.isPro;
        if (heartsActive) {
          const wasFull = progress.hearts >= MAX_HEARTS;
          const nextHearts = Math.max(0, progress.hearts - 1);
          const nextProg: LocalProgress = {
            ...progress,
            hearts: nextHearts,
            lastHeartRegen: wasFull ? Date.now() : progress.lastHeartRegen,
          };
          setProgress(nextProg);
          persistProgress(nextProg, isAuthenticated);
          if (nextHearts <= 0) {
            setShowHeartsModal(true);
          }
        }
      }

      setFeedback({ isCorrect, explanation, requeued });
    },
    [feedback, clearTimer, isRecovery, topic, polityQueue, index, progress]
  );

  const handleNext = () => {
    soundEngine.unlock();
    soundEngine.playTick();
    setFeedback(null);
    setCustomLine(undefined);

    if (index + 1 >= totalItems) {
      if (isRecovery) {
        const nextProg: LocalProgress = {
          ...progress,
          hearts: Math.min(MAX_HEARTS, progress.hearts + 1),
          lastHeartRegen: Date.now(),
        };
        setProgress(nextProg);
        persistProgress(nextProg, isAuthenticated);
        setIsRecovery(false);
        setIndex(0);
        setMood("happy");
        soundEngine.play("complete");
        return;
      }

      const nextCompleted = progress.completedLessons.includes(topic.id)
        ? progress.completedLessons
        : [...progress.completedLessons, topic.id];
      const nextProg: LocalProgress = {
        ...progress,
        xp: progress.xp + topic.xpReward,
        streak: Math.max(1, progress.streak),
        completedLessons: nextCompleted,
      };
      setProgress(nextProg);
      persistProgress(nextProg, isAuthenticated);
      setCompleted(true);
      setMood("happy");
      soundEngine.play("complete");
    } else {
      setIndex((i) => i + 1);
      setMood("thinking");
    }
  };

  const handleStartRecovery = () => {
    soundEngine.unlock();
    soundEngine.playTick();
    setShowHeartsModal(false);
    setFeedback(null);
    setIsRecovery(true);
    setRecoveryQueue(HEART_RECOVERY_QUESTIONS);
    setIndex(0);
    setMood("thinking");
  };

  const handleUpgradePro = () => {
    const nextProg: LocalProgress = {
      ...progress,
      isPro: true,
      hearts: MAX_HEARTS,
    };
    setProgress(nextProg);
    persistProgress(nextProg, isAuthenticated);
    setShowHeartsModal(false);
    soundEngine.play("complete");
  };

  if (showIntro) {
    return (
      <ModeIntroCard
        meta={MODE_INTROS[topic.gameMode]}
        onStart={handleDismissIntro}
      />
    );
  }

  if (completed) {
    const accuracy = Math.min(
      100,
      Math.round((correctCount / Math.max(1, topic.questionCount)) * 100)
    );
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-[#09090B] px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-[460px] space-y-5 rounded-3xl border border-[#D4AF37]/40 bg-[#141417] p-6 text-center shadow-2xl"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F97316] to-[#EAB308] text-[#09090B]">
            <Trophy size={34} weight="fill" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-[0.16em] text-[#EAB308]">
              Drill Complete
            </span>
            <h1 className="mt-1 text-2xl font-black text-[#E2E8F0]">
              {topic.title}
            </h1>
          </div>

          <MascotStage
            persona={topic.persona}
            mood="happy"
            reactionTick={7}
            customLine={`Shabash! +${topic.xpReward} XP added to your RankFlix profile!`}
          />

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-white/10 bg-[#09090B] p-3">
              <p className="text-[10px] font-bold uppercase text-[#94A3B8]">XP</p>
              <p className="mt-0.5 text-lg font-black text-[#EAB308]">
                +{topic.xpReward}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#09090B] p-3">
              <p className="text-[10px] font-bold uppercase text-[#94A3B8]">
                Accuracy
              </p>
              <p className="mt-0.5 text-lg font-black text-[#E2E8F0]">
                {accuracy}%
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#09090B] p-3">
              <p className="text-[10px] font-bold uppercase text-[#94A3B8]">
                Streak
              </p>
              <p className="mt-0.5 text-lg font-black text-[#F97316]">
                {progress.streak}d
              </p>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="space-y-2.5 rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#EAB308]/15 via-[#141417] to-[#09090B] p-4 text-left">
              <p className="text-xs font-black uppercase tracking-wider text-[#EAB308]">
                Save your Streak &amp; XP across devices
              </p>
              <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                Sign in with Google to sync your progress to the cloud—your guest XP &amp; completed drills merge automatically.
              </p>
              <Link
  href="/sign-in"
  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EAB308] text-xs font-black text-[#09090B] shadow-md transition-all hover:brightness-110 active:scale-95"
>
  <span>Sign In to Save Progress</span>
</Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F97316] text-sm font-black text-[#09090B] shadow-lg shadow-orange-500/25 active:scale-95"
          >
            <span>Back to Discovery Home</span>
            <ArrowRight size={18} weight="bold" />
          </button>
        </motion.div>
      </div>
    );
  }

  const pct = totalItems > 0 ? Math.round(((index + (feedback ? 1 : 0)) / totalItems) * 100) : 0;

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#09090B]">
      {/* Top Focused Game Header */}
     {/* Top Focused Game Header */}
      <header className="shrink-0 border-b border-white/10 bg-[#09090B]/95 px-3.5 py-2 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[480px] items-center gap-2.5">
          <button
            type="button"
            onClick={() => router.push("/")}
            aria-label="Exit game"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-[#141417] text-[#94A3B8] hover:text-[#E2E8F0]"
          >
            <X size={18} weight="bold" />
          </button>

          <div className="min-w-0 flex-1">
            <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
              <span className="truncate text-[#E2E8F0]">
                {isRecovery ? "Heart Recovery Drill" : topic.title}
              </span>
              <span className="text-[#94A3B8]">
                {Math.min(index + 1, totalItems)}/{totalItems}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#EAB308] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex h-10 shrink-0 items-center gap-1 rounded-xl border border-[#EF4444]/35 bg-[#141417] px-2.5 text-xs font-extrabold text-[#E2E8F0]">
            <Heart size={15} weight="fill" className="text-[#EF4444]" />
            <span>
              {progress.isPro || topic.heartFree ? "∞" : progress.hearts}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowIntro(true)}
            aria-label="Why this mode works"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#141417] text-[#EAB308]"
          >
            <Info size={18} weight="duotone" />
          </button>

          <SoundToggle compact />
        </div>
      </header>

    {/* Main Single-Screen Focused 480px Stage */}
      <main className="flex-1 overflow-y-auto overscroll-contain px-3.5 py-2">
        <div
          className={`mx-auto w-full max-w-[480px] space-y-2.5 ${
            feedback ? "pb-24" : "pb-2"
          }`}
        ></div>
        <div className="mx-auto w-full max-w-[480px] space-y-3.5 pb-28">
          <MascotStage
            persona={isRecovery ? "judge" : topic.persona}
            mood={mood}
            reactionTick={reactionTick}
            customLine={customLine}
          />

          {isRecovery && recoveryQueue[index] && (
            <PolityEngine
              key={`rec-${index}`}
              question={recoveryQueue[index]}
              disabled={Boolean(feedback)}
              onPartialReaction={(m) => {
                setMood(m);
                setReactionTick((t) => t + 1);
              }}
              onAnswer={(ok, exp) => handleAnswer(ok, exp)}
            />
          )}

          {!isRecovery && topic.data?.mode === "polity-core" && polityQueue[index] && (
            <PolityEngine
              key={polityQueue[index].key}
              question={polityQueue[index].q}
              disabled={Boolean(feedback)}
              onPartialReaction={(m) => {
                setMood(m);
                setReactionTick((t) => t + 1);
              }}
              onAnswer={(ok, exp) => handleAnswer(ok, exp)}
            />
          )}

          {!isRecovery && topic.data?.mode === "visual-recall" && topic.data.items[index] && (
            <VisualRecall
              key={topic.data.items[index].id}
              question={topic.data.items[index]}
              disabled={Boolean(feedback)}
              onAnswer={(ok, exp) => handleAnswer(ok, exp)}
            />
          )}

          {!isRecovery && topic.data?.mode === "bomb-defuser" && topic.data.items[index] && (
            <BombDefuser
              key={topic.data.items[index].id}
              question={topic.data.items[index]}
              disabled={Boolean(feedback)}
              onAnswer={(ok, exp) => handleAnswer(ok, exp)}
            />
          )}

          {!isRecovery && topic.data?.mode === "locker-crack" && topic.data.items[index] && (
            <LockerCrack
              key={topic.data.items[index].id}
              question={topic.data.items[index]}
              disabled={Boolean(feedback)}
              onAnswer={(ok, exp) => handleAnswer(ok, exp)}
            />
          )}

          {!isRecovery && topic.data?.mode === "admin-roleplay" && topic.data.items[index] && (
            <AdminRoleplay
              key={topic.data.items[index].id}
              question={topic.data.items[index]}
              disabled={Boolean(feedback)}
              onAnswer={(ok, exp, line) => handleAnswer(ok, exp, line)}
            />
          )}

          {!isRecovery && topic.data?.mode === "visual-idiom" && topic.data.items[index] && (
            <VisualIdiom
              key={topic.data.items[index].id}
              question={topic.data.items[index]}
              disabled={Boolean(feedback)}
              onAnswer={(ok, exp) => handleAnswer(ok, exp)}
            />
          )}
        </div>
      </main>

      {/* Bottom Feedback Drawer */}
      <AnimatePresence>
        {feedback && !showHeartsModal && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className={`fixed inset-x-0 bottom-0 z-40 border-t px-4 pb-5 pt-4 backdrop-blur-xl ${
              feedback.isCorrect
                ? "border-[#10B981]/50 bg-[#0d1a16]/95"
                : "border-[#EF4444]/50 bg-[#1c0f12]/95"
            }`}
          >
            <div className="mx-auto w-full max-w-[480px] space-y-3">
              <div className="flex items-start gap-2.5">
                {feedback.isCorrect ? (
                  <CheckCircle
                    size={22}
                    weight="fill"
                    className="mt-0.5 shrink-0 text-[#10B981]"
                  />
                ) : (
                  <XCircle
                    size={22}
                    weight="fill"
                    className="mt-0.5 shrink-0 text-[#EF4444]"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-black ${
                      feedback.isCorrect ? "text-[#10B981]" : "text-[#EF4444]"
                    }`}
                  >
                    {feedback.isCorrect
                      ? "Sahi Jawab!"
                      : feedback.requeued
                      ? "Not Quite — Re-queued at End!"
                      : "Incorrect — Review the Trick"}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#E2E8F0]">
                    {feedback.explanation}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className={`flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-black text-[#09090B] active:scale-95 ${
                  feedback.isCorrect
                    ? "bg-[#10B981] text-[#09090B]"
                    : "bg-[#EF4444] text-white"
                }`}
              >
                <span>
                  {index + 1 >= totalItems ? "Finish Drill" : "Continue"}
                </span>
                <Sparkle size={16} weight="fill" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showHeartsModal && (
        <HeartsModal
          persona={topic.persona}
          progress={progress}
          onPracticeRecovery={handleStartRecovery}
          onUpgradePro={handleUpgradePro}
          onGoHome={() => router.push("/")}
        />
      )}
    </div>
  );
}
