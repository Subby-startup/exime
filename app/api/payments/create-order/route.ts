import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongodb";
import { getRazorpayClient } from "@/lib/razorpay";
import { Coupon } from "@/models/Coupon";
import { PRO_FINAL_PRICE_INR, PRO_ORIGINAL_PRICE_INR } from "@/lib/pricing";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json(
      { error: "Please sign in to purchase Pro Pass." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const rawCoupon =
      typeof body?.couponCode === "string"
        ? body.couponCode.trim().toUpperCase()
        : "";

    let appliedCoupon: string | null = null;
    let finalPriceInr = PRO_ORIGINAL_PRICE_INR;

    if (rawCoupon) {
      const db = await connectToDatabase();
      if (!db) {
        return NextResponse.json(
          { error: "Database connection required to apply coupon." },
          { status: 503 }
        );
      }

      const coupon = await Coupon.findOne({ code: rawCoupon }).lean();
      if (!coupon || !coupon.isActive) {
        return NextResponse.json(
          { error: "Invalid or inactive coupon code." },
          { status: 400 }
        );
      }
      if (coupon.ownerUserId === userId) {
        return NextResponse.json(
          { error: "You cannot use your own referral code." },
          { status: 400 }
        );
      }

      appliedCoupon = coupon.code;
      finalPriceInr = PRO_FINAL_PRICE_INR;
    }

    const amountPaise = finalPriceInr * 100;
    const razorpay = getRazorpayClient();

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `rf_${userId.slice(-8)}_${Date.now()}`,
      notes: {
        userId,
        couponCode: appliedCoupon || "",
      },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      finalPrice: finalPriceInr,
      appliedCoupon,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create Razorpay order.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}