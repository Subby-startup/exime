import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongodb";
import { UserProgress } from "@/models/UserProgress";
import { Coupon } from "@/models/Coupon";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const upiId = typeof body?.upiId === "string" ? body.upiId.trim() : "";

    if (!upiId || !upiId.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid UPI ID (e.g., name@okaxis)." },
        { status: 400 }
      );
    }

    const db = await connectToDatabase();
    if (!db) {
      return NextResponse.json(
        { error: "Database not connected." },
        { status: 503 }
      );
    }

    await UserProgress.findOneAndUpdate(
      { userId },
      { $set: { upiId } },
      { upsert: true }
    );

    await Coupon.updateMany(
      { ownerUserId: userId, type: "user" },
      { $set: { ownerUpiId: upiId } }
    );

    return NextResponse.json({ saved: true, upiId });
  } catch {
    return NextResponse.json(
      { error: "Failed to save UPI ID." },
      { status: 500 }
    );
  }
}