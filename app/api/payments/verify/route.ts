import crypto from "crypto";
import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Coupon } from "@/models/Coupon";
import { ReferralTransaction } from "@/models/ReferralTransaction";
import { UserProgress } from "@/models/UserProgress";
import {
  PRO_FINAL_PRICE_INR,
  PRO_ORIGINAL_PRICE_INR,
} from "@/lib/pricing";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "RAZORPAY_KEY_SECRET is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      couponCode,
    } = body ?? {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { verified: false, error: "Missing Razorpay payment fields." },
        { status: 400 }
      );
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigBuf = Buffer.from(String(razorpay_signature), "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");
    const isSignatureValid =
      sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);

    if (!isSignatureValid) {
      return NextResponse.json(
        { verified: false, error: "Invalid payment signature." },
        { status: 400 }
      );
    }

    const activatedAt = new Date();
    const db = await connectToDatabase();
    if (db) {
      await UserProgress.findOneAndUpdate(
        { userId },
        {
          $set: {
            isPro: true,
            proActivatedAt: activatedAt,
            hearts: 5,
          },
        },
        { upsert: true }
      );

      const normalizedCode =
        typeof couponCode === "string" ? couponCode.trim().toUpperCase() : "";

      if (normalizedCode) {
        const existingTx = await ReferralTransaction.findOne({
          razorpayPaymentId: razorpay_payment_id,
        }).lean();

        if (!existingTx) {
          const coupon = await Coupon.findOne({ code: normalizedCode }).lean();
          if (coupon && coupon.isActive && coupon.ownerUserId !== userId) {
            await Coupon.updateOne(
              { _id: coupon._id },
              { $inc: { usageCount: 1 } }
            );

            let ownerUpiId = coupon.ownerUpiId;
            if (coupon.type === "user") {
              const ownerDoc = await UserProgress.findOne({
                userId: coupon.ownerUserId,
              }).lean();
              ownerUpiId = ownerDoc?.upiId || ownerUpiId;

              await UserProgress.updateOne(
                { userId: coupon.ownerUserId },
                {
                  $inc: {
                    totalEarned: coupon.rewardAmount,
                    pendingPayout: coupon.rewardAmount,
                    totalReferrals: 1,
                  },
                }
              );
            }

            await ReferralTransaction.create({
              buyerUserId: userId,
              couponCode: coupon.code,
              couponType: coupon.type,
              ownerUserId: coupon.ownerUserId,
              ownerName: coupon.ownerName,
              ownerUpiId,
              originalAmount: PRO_ORIGINAL_PRICE_INR,
              paidAmount: PRO_FINAL_PRICE_INR,
              rewardAmount: coupon.rewardAmount,
              razorpayOrderId: razorpay_order_id,
              razorpayPaymentId: razorpay_payment_id,
              payoutStatus: "pending",
            });
          }
        }
      }
    }

    return NextResponse.json({
      verified: true,
      isPro: true,
      proActivatedAt: activatedAt.toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ verified: false, error: message }, { status: 500 });
  }
}