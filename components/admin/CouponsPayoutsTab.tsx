"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle,
  CurrencyInr,
  Plus,
  Tag,
  ToggleLeft,
  ToggleRight,
  Trash,
  XCircle,
} from "@phosphor-icons/react";
import {
  INFLUENCER_REFERRAL_REWARD_INR,
  PRO_DISCOUNT_PERCENT,
} from "@/lib/pricing";

interface AdminCoupon {
  _id: string;
  code: string;
  type: "user" | "influencer";
  ownerName: string;
  ownerUpiId?: string;
  discountPercent: number;
  rewardAmount: number;
  usageCount: number;
  isActive: boolean;
  createdAt: string;
}

interface AdminTransaction {
  _id: string;
  buyerUserId: string;
  couponCode: string;
  couponType: "user" | "influencer";
  ownerName: string;
  ownerUpiId?: string;
  originalAmount: number;
  paidAmount: number;
  rewardAmount: number;
  razorpayPaymentId: string;
  payoutStatus: "pending" | "paid";
  createdAt: string;
}

export function CouponsPayoutsTab() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [transactions, setTransactions] = useState<AdminTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbMode, setDbMode] = useState<"mongodb" | "localStorage">("mongodb");

  const [code, setCode] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [ownerUpiId, setOwnerUpiId] = useState("");
  const [creating, setCreating] = useState(false);
  const [formMsg, setFormMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, pRes] = await Promise.all([
        fetch("/api/admin/coupons", { cache: "no-store" }),
        fetch("/api/admin/payouts", { cache: "no-store" }),
      ]);
      const cData = await cRes.json();
      const pData = await pRes.json();

      if (cData.mode === "localStorage" || pData.mode === "localStorage") {
        setDbMode("localStorage");
      } else {
        setDbMode("mongodb");
      }

      setCoupons(Array.isArray(cData.coupons) ? cData.coupons : []);
      setTransactions(
        Array.isArray(pData.transactions) ? pData.transactions : []
      );
    } catch {
      // Ignore transient load error
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setFormMsg(null);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, ownerName, ownerUpiId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormMsg({
          type: "error",
          text: data.error || "Failed to create coupon.",
        });
      } else {
        setCode("");
        setOwnerName("");
        setOwnerUpiId("");
        setFormMsg({
          type: "success",
          text: `Influencer code "${data.coupon.code}" created (₹${INFLUENCER_REFERRAL_REWARD_INR} reward, ${PRO_DISCOUNT_PERCENT}% off).`,
        });
        await loadData();
      }
    } catch {
      setFormMsg({ type: "error", text: "Network error creating coupon." });
    } finally {
      setCreating(false);
    }
  };

  const handleToggleCoupon = async (coupon: AdminCoupon) => {
    await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon._id, isActive: !coupon.isActive }),
    });
    await loadData();
  };

  const handleDeleteCoupon = async (id: string) => {
    await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await loadData();
  };

  const handleMarkPaid = async (transactionId: string) => {
    await fetch("/api/admin/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transactionId }),
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      {dbMode === "localStorage" && (
        <div className="rounded-2xl border border-[#EAB308]/40 bg-[#EAB308]/10 px-4 py-3 text-xs font-bold text-[#EAB308]">
          Connect <code className="font-mono">MONGODB_URI</code> in{" "}
          <code className="font-mono">.env.local</code> to create influencer
          coupons and track Razorpay referral payouts.
        </div>
      )}

      <div className="space-y-4 rounded-3xl border border-white/12 bg-[#141417] p-5">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[#EAB308]">
            <Tag size={16} weight="duotone" />
            Influencer Coupon Generator
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Fixed at {PRO_DISCOUNT_PERCENT}% OFF (₹179 checkout) •{" "}
            <strong className="text-[#E2E8F0]">
              ₹{INFLUENCER_REFERRAL_REWARD_INR}
            </strong>{" "}
            influencer reward per Pro signup.
          </p>
        </div>

        <form
          onSubmit={handleCreateCoupon}
          className="grid grid-cols-1 gap-3 sm:grid-cols-4"
        >
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Code (e.g., RAVI10)"
            required
            className="rounded-xl border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#E2E8F0] outline-none focus:border-[#F97316]"
          />
          <input
            type="text"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder="Influencer Name"
            required
            className="rounded-xl border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
          />
          <input
            type="text"
            value={ownerUpiId}
            onChange={(e) => setOwnerUpiId(e.target.value)}
            placeholder="UPI ID (optional)"
            className="rounded-xl border border-white/15 bg-[#09090B] px-3.5 py-2.5 text-xs text-[#E2E8F0] outline-none focus:border-[#F97316]"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-xs font-black text-[#09090B] hover:bg-orange-400 active:scale-95 disabled:opacity-50"
          >
            <Plus size={15} weight="bold" />
            <span>{creating ? "Creating..." : "Create Code"}</span>
          </button>
        </form>

        {formMsg && (
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold ${
              formMsg.type === "success"
                ? "border-[#10B981]/45 bg-[#10B981]/15 text-[#10B981]"
                : "border-[#EF4444]/45 bg-[#EF4444]/15 text-[#EF4444]"
            }`}
          >
            {formMsg.type === "success" ? (
              <CheckCircle size={15} weight="fill" />
            ) : (
              <XCircle size={15} weight="fill" />
            )}
            <span>{formMsg.text}</span>
          </div>
        )}

        <div className="space-y-2 pt-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-[#94A3B8]">
            Influencer Codes ({coupons.length})
          </h3>
          {loading ? (
            <p className="text-xs text-[#94A3B8]">Loading coupons...</p>
          ) : coupons.length === 0 ? (
            <p className="rounded-2xl border border-white/10 bg-[#09090B] p-4 text-xs text-[#94A3B8]">
              No influencer coupons created yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {coupons.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#09090B] p-3.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-[#EAB308]">
                        {c.code}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                          c.isActive
                            ? "bg-[#10B981]/15 text-[#10B981]"
                            : "bg-white/10 text-[#94A3B8]"
                        }`}
                      >
                        {c.isActive ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-semibold text-[#E2E8F0]">
                      {c.ownerName}
                      {c.ownerUpiId ? ` • ${c.ownerUpiId}` : ""}
                    </p>
                    <p className="text-[11px] text-[#94A3B8]">
                      Uses: <strong className="text-[#E2E8F0]">{c.usageCount}</strong> •
                      Reward: ₹{c.rewardAmount}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c)}
                      title={c.isActive ? "Pause coupon" : "Activate coupon"}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#141417] text-[#E2E8F0] hover:border-[#F97316]"
                    >
                      {c.isActive ? (
                        <ToggleRight size={20} weight="fill" className="text-[#10B981]" />
                      ) : (
                        <ToggleLeft size={20} className="text-[#94A3B8]" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCoupon(c._id)}
                      title="Delete coupon"
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20"
                    >
                      <Trash size={16} weight="bold" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4 rounded-3xl border border-white/12 bg-[#141417] p-5">
        <div>
          <h2 className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-[#EAB308]">
            <CurrencyInr size={16} weight="duotone" />
            Payouts Ledger ({transactions.length})
          </h2>
          <p className="mt-0.5 text-xs text-[#94A3B8]">
            Every Pro Pass purchase using a User (₹25) or Influencer (₹99) code.
          </p>
        </div>

        {loading ? (
          <p className="text-xs text-[#94A3B8]">Loading transactions...</p>
        ) : transactions.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-[#09090B] p-4 text-xs text-[#94A3B8]">
            No referral transactions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#09090B]">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[10px] font-black uppercase tracking-wider text-[#94A3B8]">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Coupon</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Owner &amp; UPI</th>
                  <th className="px-4 py-3">Reward</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {transactions.map((tx) => (
                  <tr key={tx._id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 text-[#94A3B8]">
                      {new Date(tx.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 font-mono font-black text-[#EAB308]">
                      {tx.couponCode}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          tx.couponType === "influencer"
                            ? "bg-[#F97316]/15 text-[#F97316]"
                            : "bg-white/10 text-[#E2E8F0]"
                        }`}
                      >
                        {tx.couponType === "influencer"
                          ? "Influencer ₹99"
                          : "User ₹25"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#E2E8F0]">{tx.ownerName}</p>
                      <p className="text-[11px] text-[#94A3B8]">
                        {tx.ownerUpiId || "No UPI set"}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-black text-[#E2E8F0]">
                      ₹{tx.rewardAmount}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                          tx.payoutStatus === "paid"
                            ? "bg-[#10B981]/15 text-[#10B981]"
                            : "bg-[#EAB308]/15 text-[#EAB308]"
                        }`}
                      >
                        {tx.payoutStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {tx.payoutStatus === "pending" ? (
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(tx._id)}
                          className="rounded-xl bg-[#10B981] px-3 py-1.5 text-[11px] font-black text-[#09090B] hover:brightness-110 active:scale-95"
                        >
                          Mark Paid
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#10B981]">
                          <CheckCircle size={14} weight="fill" />
                          Settled
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}