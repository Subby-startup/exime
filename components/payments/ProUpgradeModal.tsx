"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Show, useUser } from "@clerk/nextjs";
import {
  CalendarCheck,
  CheckCircle,
  Crown,
  LockKey,
  ShieldCheck,
  SpinnerGap,
  Tag,
  X,
  XCircle,
} from "@phosphor-icons/react";
import { PRO_FINAL_PRICE_INR, PRO_ORIGINAL_PRICE_INR } from "@/lib/pricing";
import { soundEngine } from "@/lib/soundEngine";

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string };
  theme?: { color?: string };
  handler: (response: RazorpayHandlerResponse) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

interface ProUpgradeModalProps {
  open: boolean;
  isPro?: boolean;
  proActivatedAt?: string;
  lockedTitle?: string | null;
  onClose: () => void;
  onSuccess: (proActivatedAt?: string) => void;
}

export function ProUpgradeModal({
  open,
  isPro = false,
  proActivatedAt,
  lockedTitle,
  onClose,
  onSuccess,
}: ProUpgradeModalProps) {
  const { user } = useUser();
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponStatus, setCouponStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [validating, setValidating] = useState(false);
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [unlockedSuccess, setUnlockedSuccess] = useState(false);

  if (!open) return null;

  const finalPrice = appliedCoupon
    ? PRO_FINAL_PRICE_INR
    : PRO_ORIGINAL_PRICE_INR;

  const activatedDate = proActivatedAt ? new Date(proActivatedAt) : new Date();
  const validUntilDate = new Date(activatedDate);
  validUntilDate.setFullYear(validUntilDate.getFullYear() + 1);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    setValidating(true);
    setCouponStatus(null);
    setPayError(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();

      if (res.ok && data.valid) {
        setAppliedCoupon(data.code);
        setCouponStatus({
          type: "success",
          message: `${data.discountPercent}% OFF applied! New price: ₹${data.finalPrice}`,
        });
        soundEngine.play("correct");
      } else {
        setAppliedCoupon(null);
        setCouponStatus({
          type: "error",
          message: data.error || "Invalid or expired coupon code.",
        });
        soundEngine.play("wrong");
      }
    } catch {
      setAppliedCoupon(null);
      setCouponStatus({
        type: "error",
        message: "Unable to validate coupon right now.",
      });
    } finally {
      setValidating(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponStatus(null);
  };

  const handlePay = async () => {
    setPaying(true);
    setPayError(null);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error("Failed to load Razorpay Checkout. Check your connection.");
      }

      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode: appliedCoupon }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.orderId || !orderData.keyId) {
        throw new Error(
          orderData.error || "Could not initialize Razorpay order."
        );
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "RankFlix Pro Pass",
        description: appliedCoupon
          ? `1-Year Pro Pass (Code: ${appliedCoupon})`
          : "1-Year Pro Pass — Unlimited Hearts & All Subjects",
        order_id: orderData.orderId,
        prefill: {
          name: user?.fullName || undefined,
          email: user?.primaryEmailAddress?.emailAddress || undefined,
        },
        theme: { color: "#F97316" },
        modal: { ondismiss: () => setPaying(false) },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                couponCode: appliedCoupon,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }

            soundEngine.play("complete");
            setUnlockedSuccess(true);
            setPaying(false);
            onSuccess(verifyData.proActivatedAt);
          } catch (verifyErr) {
            setPayError(
              verifyErr instanceof Error ? verifyErr.message : "Verification failed."
            );
            setPaying(false);
          }
        },
      });

      rzp.open();
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : "Payment could not be started."
      );
      setPaying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/85 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-[440px] space-y-4 rounded-3xl border border-[#D4AF37]/45 bg-[#141417] p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Pro modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-[#94A3B8] hover:text-[#E2E8F0]"
        >
          <X size={16} weight="bold" />
        </button>

        {isPro || unlockedSuccess ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#10B981]/20 text-[#10B981]">
              <CheckCircle size={38} weight="fill" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#10B981]">
                <Crown size={12} weight="fill" />
                Pro Pass Active
              </span>
              <h2 className="mt-2 text-2xl font-black text-[#E2E8F0]">
                Unlimited Hearts &amp; All Vaults Unlocked!
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                All 5 subjects, 6 interactive game modes, and infinite hearts are active on your account.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[#10B981]/35 bg-[#09090B] p-3.5 text-left">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Activated On
                </p>
                <p className="mt-0.5 text-sm font-black text-[#E2E8F0]">
                  {formatDate(activatedDate)}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#10B981]">
                  <CalendarCheck size={12} weight="fill" />
                  Valid Until
                </p>
                <p className="mt-0.5 text-sm font-black text-[#EAB308]">
                  {formatDate(validUntilDate)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[50px] w-full items-center justify-center rounded-2xl bg-[#10B981] text-sm font-black text-[#09090B] active:scale-95"
            >
              Continue Learning
            </button>
          </div>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EAB308] to-[#D4AF37] px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#09090B]">
              <Crown size={13} weight="fill" />
              RankFlix Pro Pass
            </span>

            <div>
              <h2 className="text-xl font-black text-[#E2E8F0]">
                {lockedTitle
                  ? `Unlock "${lockedTitle}" & All Vaults`
                  : "Pro Pass — ₹199/year"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                Unlimited Hearts + All 5 Subjects &amp; 6 Game Modes + 100% Ad-Free for SSC, Railways &amp; State PCS.
              </p>
            </div>

            <div className="flex items-baseline justify-between rounded-2xl border border-white/10 bg-[#09090B] px-4 py-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                  Annual Pass
                </p>
                <div className="mt-0.5 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-[#EAB308]">
                    ₹{finalPrice}
                  </span>
                  {appliedCoupon && (
                    <span className="text-xs font-bold text-[#94A3B8] line-through">
                      ₹{PRO_ORIGINAL_PRICE_INR}
                    </span>
                  )}
                  <span className="text-xs font-semibold text-[#94A3B8]">
                    /year
                  </span>
                </div>
              </div>
              {appliedCoupon && (
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="rounded-lg border border-[#10B981]/40 bg-[#10B981]/15 px-2.5 py-1 text-[11px] font-black text-[#10B981]"
                >
                  {appliedCoupon} ×
                </button>
              )}
            </div>

            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">
                <Tag size={13} weight="duotone" className="text-[#F97316]" />
                Have a Coupon Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Enter code (e.g., EXAM7K2P)"
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#E2E8F0] outline-none focus:border-[#F97316]"
                />
                <button
                  type="submit"
                  disabled={validating || !couponInput.trim()}
                  className="shrink-0 rounded-xl border border-[#F97316]/50 bg-[#F97316]/15 px-4 text-xs font-black text-[#F97316] transition-colors hover:bg-[#F97316]/25 disabled:opacity-45"
                >
                  {validating ? "Checking..." : "Apply"}
                </button>
              </div>

              {couponStatus && (
                <div
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
                    couponStatus.type === "success"
                      ? "border-[#10B981]/45 bg-[#10B981]/15 text-[#10B981]"
                      : "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#EF4444]"
                  }`}
                >
                  {couponStatus.type === "success" ? (
                    <CheckCircle size={15} weight="fill" />
                  ) : (
                    <XCircle size={15} weight="fill" />
                  )}
                  <span>{couponStatus.message}</span>
                </div>
              )}
            </form>

            {payError && (
              <div className="flex items-center gap-1.5 rounded-xl border border-[#EF4444]/45 bg-[#EF4444]/15 px-3 py-2 text-xs font-bold text-[#EF4444]">
                <XCircle size={15} weight="fill" className="shrink-0" />
                <span>{payError}</span>
              </div>
            )}

            <Show when="signed-out">
              <Link
                href="/sign-in"
                onClick={onClose}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#F97316] to-[#EAB308] text-sm font-black text-[#09090B] shadow-lg active:scale-95"
              >
                <LockKey size={18} weight="fill" />
                <span>Sign In to Pay ₹{finalPrice}</span>
              </Link>
            </Show>

            <Show when="signed-in">
              <button
                type="button"
                disabled={paying}
                onClick={handlePay}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#EAB308] to-[#D4AF37] text-sm font-black text-[#09090B] shadow-lg transition-all hover:brightness-110 active:scale-95 disabled:opacity-60"
              >
                {paying ? (
                  <>
                    <SpinnerGap size={18} className="animate-spin" />
                    <span>Opening Razorpay...</span>
                  </>
                ) : (
                  <>
                    <Crown size={18} weight="fill" />
                    <span>Pay ₹{finalPrice}</span>
                  </>
                )}
              </button>
            </Show>

            <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-[#94A3B8]">
              <ShieldCheck size={14} weight="fill" className="text-[#10B981]" />
              Secured by Razorpay • UPI, Cards &amp; NetBanking
            </p>
          </>
        )}
      </div>
    </div>
  );
}