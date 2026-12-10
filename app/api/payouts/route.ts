import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ReferralTransaction } from "@/models/ReferralTransaction";
import { UserProgress } from "@/models/UserProgress";

export async function GET() {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json({ mode: "localStorage", transactions: [] });
  }

  const transactions = await ReferralTransaction.find({})
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({ mode: "mongodb", transactions });
}

export async function POST(request: Request) {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json(
      { error: "MONGODB_URI is required." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const transactionId = body?.transactionId;
    if (!transactionId) {
      return NextResponse.json(
        { error: "transactionId is required." },
        { status: 400 }
      );
    }

    const tx = await ReferralTransaction.findById(transactionId);
    if (!tx) {
      return NextResponse.json(
        { error: "Transaction not found." },
        { status: 404 }
      );
    }

    if (tx.payoutStatus === "paid") {
      return NextResponse.json({ transaction: tx.toObject(), alreadyPaid: true });
    }

    tx.payoutStatus = "paid";
    await tx.save();

    if (tx.couponType === "user") {
      const owner = await UserProgress.findOne({ userId: tx.ownerUserId });
      if (owner) {
        owner.pendingPayout = Math.max(
          0,
          (owner.pendingPayout || 0) - tx.rewardAmount
        );
        await owner.save();
      }
    }

    return NextResponse.json({ transaction: tx.toObject() });
  } catch {
    return NextResponse.json(
      { error: "Failed to mark payout as paid." },
      { status: 500 }
    );
  }
}