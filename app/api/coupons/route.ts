import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Coupon } from "@/models/Coupon";
import {
  INFLUENCER_REFERRAL_REWARD_INR,
  PRO_DISCOUNT_PERCENT,
} from "@/lib/pricing";

export async function GET() {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json({ mode: "localStorage", coupons: [] });
  }

  const coupons = await Coupon.find({ type: "influencer" })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ mode: "mongodb", coupons });
}

export async function POST(request: Request) {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json(
      { error: "MONGODB_URI is required to manage influencer coupons." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const code =
      typeof body?.code === "string"
        ? body.code.trim().toUpperCase().replace(/\s+/g, "")
        : "";
    const ownerName =
      typeof body?.ownerName === "string" ? body.ownerName.trim() : "";
    const ownerUpiId =
      typeof body?.ownerUpiId === "string" ? body.ownerUpiId.trim() : "";

    if (!code || code.length < 3) {
      return NextResponse.json(
        { error: "Coupon code must be at least 3 characters." },
        { status: 400 }
      );
    }
    if (!ownerName) {
      return NextResponse.json(
        { error: "Influencer name is required." },
        { status: 400 }
      );
    }

    const exists = await Coupon.exists({ code });
    if (exists) {
      return NextResponse.json(
        { error: `Coupon code "${code}" already exists.` },
        { status: 409 }
      );
    }

    const created = await Coupon.create({
      code,
      type: "influencer",
      ownerUserId: "admin",
      ownerName,
      ownerUpiId: ownerUpiId || undefined,
      discountPercent: PRO_DISCOUNT_PERCENT,
      rewardAmount: INFLUENCER_REFERRAL_REWARD_INR,
      usageCount: 0,
      isActive: true,
    });

    return NextResponse.json({ coupon: created.toObject() }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create influencer coupon." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json(
      { error: "MONGODB_URI is required." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const { id, isActive } = body ?? {};
    if (!id || typeof isActive !== "boolean") {
      return NextResponse.json(
        { error: "Coupon id and isActive boolean are required." },
        { status: 400 }
      );
    }

    const updated = await Coupon.findByIdAndUpdate(
      id,
      { $set: { isActive } },
      { new: true }
    ).lean();

    return NextResponse.json({ coupon: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update coupon." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json(
      { error: "MONGODB_URI is required." },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing coupon id." }, { status: 400 });
    }

    await Coupon.findByIdAndDelete(id);
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete coupon." },
      { status: 500 }
    );
  }
}