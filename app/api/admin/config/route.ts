import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SiteConfig } from "@/models/SiteConfig";

export async function GET() {
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json({ mode: "localStorage", config: null });
  }
  const doc = await SiteConfig.findOne({ configId: "default" }).lean();
  return NextResponse.json({ mode: "mongodb", config: doc ?? null });
}

export async function POST(request: Request) {
  const body = await request.json();
  const db = await connectToDatabase();
  if (!db) {
    return NextResponse.json({
      mode: "localStorage",
      saved: false,
      message: "MONGODB_URI not set; persisted locally in browser storage.",
    });
  }

  if (body.reset) {
    await SiteConfig.deleteOne({ configId: "default" });
    return NextResponse.json({ mode: "mongodb", reset: true });
  }

  const updated = await SiteConfig.findOneAndUpdate(
    { configId: "default" },
    {
      $set: {
        heroSlides: Array.isArray(body.heroSlides) ? body.heroSlides : [],
        topicOverrides:
          body.topicOverrides && typeof body.topicOverrides === "object"
            ? body.topicOverrides
            : {},
      },
    },
    { upsert: true, new: true }
  ).lean();

  return NextResponse.json({ mode: "mongodb", saved: true, config: updated });
}
