import { UserProgress } from "@/models/UserProgress";
import { Coupon } from "@/models/Coupon";
import { PRO_DISCOUNT_PERCENT, USER_REFERRAL_REWARD_INR } from "@/lib/pricing";

const ALPHANUM = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createRandomReferralCode(): string {
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ALPHANUM[Math.floor(Math.random() * ALPHANUM.length)];
  }
  return `EXAM${suffix}`;
}

export async function generateUniqueReferralCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const candidate = createRandomReferralCode();
    const [existingUser, existingCoupon] = await Promise.all([
      UserProgress.exists({ referralCode: candidate }),
      Coupon.exists({ code: candidate }),
    ]);
    if (!existingUser && !existingCoupon) {
      return candidate;
    }
  }
  return `EXAM${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

export async function ensureUserReferralCoupon(params: {
  userId: string;
  ownerName: string;
  referralCode?: string;
  upiId?: string;
}): Promise<string> {
  const code = params.referralCode || (await generateUniqueReferralCode());

  const existing = await Coupon.findOne({ code });
  if (!existing) {
    await Coupon.create({
      code,
      type: "user",
      ownerUserId: params.userId,
      ownerName: params.ownerName || "RankFlix Aspirant",
      ownerUpiId: params.upiId,
      discountPercent: PRO_DISCOUNT_PERCENT,
      rewardAmount: USER_REFERRAL_REWARD_INR,
      usageCount: 0,
      isActive: true,
    });
  }

  return code;
}