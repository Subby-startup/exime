import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Coupon } from "@/models/Coupon";
import { UserProgress } from "@/models/UserProgress";
import {
  PRO_DISCOUNT_AMOUNT_INR,
  PRO_DISCOUNT_PERCENT,
  PRO_FINAL_PRICE_INR,
  PRO_ORIGINAL_PRICE_INR,
  USER_REFERRAL_REWARD_INR,
} from "@/lib/pricing";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawCode = typeof body?.code === "string" ? body.code : "";
    const code = rawCode.trim().toUpperCase();

    if (!code) {
      return NextResponse.json(
        { valid: false, error: "Please enter a coupon code." },
        { status: 400 }
      );
    }

    const { userId } = await auth();
    const db = await connectToDatabase();
    if (!db) {
      return NextResponse.json(
        {
          valid: false,
          error:
            "Database not connected. Configure MONGODB_URI to validate coupons.",
        },
        { status: 503 }
      );
    }

    let coupon = await Coupon.findOne({ code }).lean();

    if (!coupon) {
      const owner = await UserProgress.findOne({ referralCode: code }).lean();
      if (owner) {
        await Coupon.create({
          code,
          type: "user",
          ownerUserId: owner.userId,
          ownerName: "RankFlix Aspirant",
          ownerUpiId: owner.upiId,
          discountPercent: PRO_DISCOUNT_PERCENT,
          rewardAmount: USER_REFERRAL_REWARD_INR,
          usageCount: 0,
          isActive: true,
        });
        coupon = await Coupon.findOne({ code }).lean();
      }
    }

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { valid: false, error: "Invalid or expired coupon code." },
        { status: 404 }
      );
    }

    if (userId && coupon.ownerUserId === userId) {
      return NextResponse.json(
        {
          valid: false,
          error: "You cannot apply your own referral code.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountPercent: coupon.discountPercent ?? PRO_DISCOUNT_PERCENT,
      originalPrice: PRO_ORIGINAL_PRICE_INR,
      discountAmount: PRO_DISCOUNT_AMOUNT_INR,
      finalPrice: PRO_FINAL_PRICE_INR,
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Failed to validate coupon." },
      { status: 500 }
    );
  }
}