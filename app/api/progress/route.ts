import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/mongodb";
import { UserProgress } from "@/models/UserProgress";
import {
  ensureUserReferralCoupon,
  generateUniqueReferralCode,
} from "@/lib/referrals";

async function resolveOwnerName(userId: string): Promise<string> {
  try {
    const client = await clerkClient();
    const user = await client.users.getUser(userId);
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    return (
      fullName ||
      user.username ||
      user.emailAddresses?.[0]?.emailAddress?.split("@")[0] ||
      "RankFlix Aspirant"
    );
  } catch {
    return "RankFlix Aspirant";
  }
}

function serializeProgress(doc: {
  userId: string;
  xp?: number;
  streak?: number;
  hearts?: number;
  lastHeartRegen?: Date | number;
  completedLessons?: string[];
  seenIntros?: Record<string, boolean>;
  isPro?: boolean;
  proActivatedAt?: Date;
  referralCode?: string;
  upiId?: string;
  totalEarned?: number;
  pendingPayout?: number;
  totalReferrals?: number;
}) {
  return {
    userId: doc.userId,
    xp: doc.xp ?? 0,
    streak: doc.streak ?? 0,
    hearts: doc.hearts ?? 5,
    lastHeartRegen: doc.lastHeartRegen
      ? new Date(doc.lastHeartRegen).getTime()
      : Date.now(),
    completedLessons: doc.completedLessons ?? [],
    seenIntros: doc.seenIntros ?? {},
    isPro: Boolean(doc.isPro),
    proActivatedAt: doc.proActivatedAt
      ? new Date(doc.proActivatedAt).toISOString()
      : undefined,
    referralCode: doc.referralCode,
    upiId: doc.upiId,
    totalEarned: doc.totalEarned ?? 0,
    pendingPayout: doc.pendingPayout ?? 0,
    totalReferrals: doc.totalReferrals ?? 0,
  };
}

export async function GET() {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json(
      { authenticated: false, mode: "localStorage", progress: null },
      { status: 401 }
    );
  }

  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json({
      authenticated: true,
      mode: "localStorage",
      progress: null,
    });
  }

  let doc = await UserProgress.findOne({ userId }).lean();
  if (!doc) {
    const referralCode = await generateUniqueReferralCode();
    const ownerName = await resolveOwnerName(userId);
    await UserProgress.create({
      userId,
      xp: 0,
      streak: 0,
      hearts: 5,
      lastHeartRegen: new Date(),
      completedLessons: [],
      seenIntros: {},
      isPro: false,
      referralCode,
      totalEarned: 0,
      pendingPayout: 0,
      totalReferrals: 0,
    });
    await ensureUserReferralCoupon({
      userId,
      ownerName,
      referralCode,
    });
    doc = await UserProgress.findOne({ userId }).lean();
  } else if (!doc.referralCode) {
    const referralCode = await generateUniqueReferralCode();
    const ownerName = await resolveOwnerName(userId);
    doc =
      (await UserProgress.findOneAndUpdate(
        { userId },
        { $set: { referralCode } },
        { new: true }
      ).lean()) ?? doc;
    await ensureUserReferralCoupon({
      userId,
      ownerName,
      referralCode,
      upiId: doc.upiId,
    });
  } else {
    const ownerName = await resolveOwnerName(userId);
    await ensureUserReferralCoupon({
      userId,
      ownerName,
      referralCode: doc.referralCode,
      upiId: doc.upiId,
    });
  }

  return NextResponse.json({
    authenticated: true,
    mode: "mongodb",
    progress: doc ? serializeProgress(doc) : null,
  });
}

export async function POST(request: Request) {
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json(
      { authenticated: false, saved: false, mode: "localStorage" },
      { status: 401 }
    );
  }

  const body = await request.json();
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json({
      authenticated: true,
      mode: "localStorage",
      saved: false,
    });
  }

  const existing = await UserProgress.findOne({ userId }).lean();
  const incomingLessons: string[] = Array.isArray(body.completedLessons)
    ? body.completedLessons
    : [];
  const incomingIntros: Record<string, boolean> =
    body.seenIntros && typeof body.seenIntros === "object"
      ? body.seenIntros
      : {};

  let nextXp = typeof body.xp === "number" ? body.xp : 0;
  let nextStreak = typeof body.streak === "number" ? body.streak : 0;
  let nextHearts =
    typeof body.hearts === "number" ? Math.max(0, Math.min(5, body.hearts)) : 5;
  let nextLastHeartRegen = body.lastHeartRegen
    ? new Date(body.lastHeartRegen)
    : new Date();
  let nextLessons = incomingLessons;
  let nextIntros = incomingIntros;

  const nextIsPro = Boolean(existing?.isPro);

  if (body.mergeGuest && existing) {
    nextXp = Math.max(existing.xp ?? 0, nextXp);
    nextStreak = Math.max(existing.streak ?? 0, nextStreak);
    nextLessons = Array.from(
      new Set([...(existing.completedLessons ?? []), ...incomingLessons])
    );
    nextIntros = {
      ...(existing.seenIntros ?? {}),
      ...incomingIntros,
    };
    nextHearts = Math.max(existing.hearts ?? 5, nextHearts);
    nextLastHeartRegen = existing.lastHeartRegen
      ? new Date(existing.lastHeartRegen)
      : nextLastHeartRegen;
  }

  const referralCode =
    existing?.referralCode || (await generateUniqueReferralCode());

  const updated = await UserProgress.findOneAndUpdate(
    { userId },
    {
      $set: {
        xp: nextXp,
        streak: nextStreak,
        hearts: nextHearts,
        lastHeartRegen: nextLastHeartRegen,
        completedLessons: nextLessons,
        seenIntros: nextIntros,
        isPro: nextIsPro,
        referralCode,
      },
    },
    { upsert: true, new: true }
  ).lean();

  return NextResponse.json({
    authenticated: true,
    mode: "mongodb",
    saved: true,
    progress: updated ? serializeProgress(updated) : null,
  });
}