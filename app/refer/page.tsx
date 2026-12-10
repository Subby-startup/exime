"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Show, useAuth } from "@clerk/nextjs";
import {
  ArrowLeft,
  CheckCircle,
  Copy,
  CurrencyInr,
  Gift,
  ShareNetwork,
  UsersThree,
  Wallet,
  XCircle,
} from "@phosphor-icons/react";
import {
  loadProgress,
  saveProgress,
  syncProgressWithCloud,
  type LocalProgress,
} from "@/lib/progressStore";
import {
  PRO_DISCOUNT_PERCENT,
  PRO_FINAL_PRICE_INR,
  USER_REFERRAL_REWARD_INR,
} from "@/lib/pricing";

export default function ReferAndEarnPage() {
  const { isLoaded, isSignedIn } = useAuth();
  const [progress, setProgress] = useState<LocalProgress>(() => loadProgress());
  const [copied, setCopied] = useState(false);
  const [upiInput, setUpiInput] = useState("");
  const [savingUpi, setSavingUpi] = useState(false);
  const [upiFeedback, setUpiFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!isLoaded) return;
    syncProgressWithCloud(Boolean(isSignedIn)).then((p) => {
      setProgress(p);
      if (p.upiId) setUpiInput(p.upiId);
    });
  }, [isLoaded, isSignedIn]);

  const code = progress.referralCode || "GENERATING...";

  const handleCopy = async () => {
    if (!progress.referralCode) return;
    try {
      await navigator.clipboard.writeText(progress.referralCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleWhatsAppShare = () => {
    if (!progress.referralCode) return;
    const text = `Use my code ${progress.referralCode} to get ${PRO_DISCOUNT_PERCENT}% off Pro Pass! Pay only ₹${PRO_FINAL_PRICE_INR}/year for Unlimited Hearts & all SSC/RRB/PCS games on RankFlix.`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleSaveUpi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingUpi(true);
    setUpiFeedback(null);
    try {
      const res = await fetch("/api/referrals/upi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upiId: upiInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setUpiFeedback({
          type: "error",
          message: data.error || "Could not save UPI ID.",
        });
      } else {
        const next = { ...progress, upiId: data.upiId };
        setProgress(next);
        saveProgress(next);
        setUpiFeedback({
          type: "success",
          message: "UPI ID saved! Payouts will be sent here.",
        });
      }
    } catch {
      setUpiFeedback({
        type: "error",
        message: "Network error while saving UPI ID.",
      });
    } finally {
      setSavingUpi(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#09090B] pb-16 text-[#E2E8F0]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090B]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-[#141417] text-[#94A3B8] hover:text-[#E2E8F0]"
            >
              <ArrowLeft size={18} weight="bold" />
            </Link>
            <div>
              <h1 className="text-base font-black text-[#E2E8F0] sm:text-lg">
                Refer &amp; Earn Cash
              </h1>
              <p className="text-[11px] text-[#94A3B8]">
                Earn ₹{USER_REFERRAL_REWARD_INR} per Pro Pass signup
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 pt-6 sm:px-6">
        <Show when="signed-out">
          <div className="space-y-4 rounded-3xl border border-[#D4AF37]/40 bg-[#141417] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F97316]/15 text-[#F97316]">
              <Gift size={30} weight="duotone" />
            </div>
            <h2 className="text-xl font-black text-[#E2E8F0]">
              Sign in to unlock your Referral Code
            </h2>
            <p className="text-xs leading-relaxed text-[#94A3B8]">
              Your friend gets {PRO_DISCOUNT_PERCENT}% OFF (pays ₹{PRO_FINAL_PRICE_INR}) &amp; you earn ₹{USER_REFERRAL_REWARD_INR} cash per Pro signup directly to your UPI.
            </p>
            <Link
              href="/sign-in"
              className="inline-flex min-h-[48px] items-center justify-center rounded-2xl bg-gradient-to-r from-[#F97316] to-[#EAB308] px-6 text-sm font-black text-[#09090B] active:scale-95"
            >
              Sign In to Get Your Code
            </Link>
          </div>
        </Show>

        <Show when="signed-in">
          <div className="space-y-4 rounded-3xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#141417] via-[#141417] to-[#F97316]/10 p-6 shadow-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAB308]/15 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#EAB308]">
              <Gift size={14} weight="fill" />
              Your Personal Coupon
            </span>

            <p className="text-sm font-semibold leading-relaxed text-[#E2E8F0]">
              Your friend gets{" "}
              <span className="font-black text-[#10B981]">
                {PRO_DISCOUNT_PERCENT}% OFF (pays ₹{PRO_FINAL_PRICE_INR})
              </span>{" "}
              &amp; you earn{" "}
              <span className="font-black text-[#EAB308]">
                ₹{USER_REFERRAL_REWARD_INR} cash
              </span>{" "}
              per Pro signup.
            </p>

            <div className="flex flex-col gap-3 rounded-2xl border border-white/15 bg-[#09090B] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#94A3B8]">
                  Referral Code
                </p>
                <p className="mt-0.5 font-mono text-2xl font-black tracking-[0.16em] text-[#EAB308]">
                  {code}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!progress.referralCode}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#141417] px-4 text-xs font-black text-[#E2E8F0] hover:border-[#F97316] disabled:opacity-50"
                >
                  {copied ? (
                    <>
                      <CheckCircle size={16} weight="fill" className="text-[#10B981]" />
                      <span className="text-[#10B981]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} weight="bold" />
                      <span>1-Tap Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  disabled={!progress.referralCode}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#10B981] px-4 text-xs font-black text-[#09090B] hover:brightness-110 active:scale-95 disabled:opacity-50"
                >
                  <ShareNetwork size={16} weight="fill" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white/12 bg-[#141417] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
                <UsersThree size={16} weight="duotone" className="text-[#F97316]" />
                <span>Total Referrals</span>
              </div>
              <p className="mt-2 text-2xl font-black text-[#E2E8F0]">
                {progress.totalReferrals}
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#141417] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
                <CurrencyInr size={16} weight="duotone" className="text-[#10B981]" />
                <span>Total Earned (₹)</span>
              </div>
              <p className="mt-2 text-2xl font-black text-[#10B981]">
                ₹{progress.totalEarned}
              </p>
            </div>

            <div className="rounded-2xl border border-white/12 bg-[#141417] p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#94A3B8]">
                <Wallet size={16} weight="duotone" className="text-[#EAB308]" />
                <span>Pending Payout (₹)</span>
              </div>
              <p className="mt-2 text-2xl font-black text-[#EAB308]">
                ₹{progress.pendingPayout}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSaveUpi}
            className="space-y-3 rounded-3xl border border-white/12 bg-[#141417] p-5"
          >
            <div>
              <h2 className="text-sm font-black text-[#E2E8F0]">
                Your UPI ID for Cash Payouts
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                We transfer your pending ₹{USER_REFERRAL_REWARD_INR} referral rewards directly to this UPI ID.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={upiInput}
                onChange={(e) => setUpiInput(e.target.value)}
                placeholder="yourname@okaxis / 9876543210@ybl"
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#09090B] px-4 py-3 text-sm text-[#E2E8F0] outline-none focus:border-[#F97316]"
              />
              <button
                type="submit"
                disabled={savingUpi || !upiInput.trim()}
                className="min-h-[46px] shrink-0 rounded-xl bg-[#F97316] px-6 text-xs font-black text-[#09090B] hover:bg-orange-400 active:scale-95 disabled:opacity-50"
              >
                {savingUpi ? "Saving..." : "Save UPI ID"}
              </button>
            </div>

            {upiFeedback && (
              <div
                className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                  upiFeedback.type === "success"
                    ? "border-[#10B981]/45 bg-[#10B981]/15 text-[#10B981]"
                    : "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#EF4444]"
                }`}
              >
                {upiFeedback.type === "success" ? (
                  <CheckCircle size={15} weight="fill" />
                ) : (
                  <XCircle size={15} weight="fill" />
                )}
                <span>{upiFeedback.message}</span>
              </div>
            )}
          </form>
        </Show>
      </main>
    </div>
  );
}