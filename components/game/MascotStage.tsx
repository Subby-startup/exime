"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import type { MascotPersona } from "@/data/catalog";

export type MascotMood = "thinking" | "impatient" | "happy" | "sad";

interface MascotStageProps {
  persona: MascotPersona;
  mood: MascotMood;
  reactionTick: number;
  customLine?: string;
}

const PERSONA_BADGES: Record<MascotPersona, Record<MascotMood, string>> = {
  judge: {
    thinking: "HON'BLE BENCH",
    impatient: "HURRY UP • 10s+",
    happy: "ORDER! ORDER!",
    sad: "OBJECTION!",
  },
  defuser: {
    thinking: "BOMB SQUAD",
    impatient: "FUSE BURNING!",
    happy: "CODE DEFUSED!",
    sad: "KABOOM!",
  },
  professor: {
    thinking: "PROF. SHARMA",
    impatient: "TIME'S TICKING!",
    happy: "TOPPER GRADE!",
    sad: "BACKBENCH ALERT!",
  },
  administrator: {
    thinking: "DM CHAMBER",
    impatient: "FILE PENDING!",
    happy: "ORDER APPROVED!",
    sad: "FILE REJECTED!",
  },
  detective: {
    thinking: "VAULT UNIT",
    impatient: "CLUE WAITING!",
    happy: "CASE CRACKED!",
    sad: "WRONG TRAIL!",
  },
};

const PERSONA_LINES: Record<MascotPersona, Record<MascotMood, string[]>> = {
  judge: {
    thinking: [
      "Soch samajh ke jawab do...",
      "Court is in session!",
      "Article dhyan se padho...",
    ],
    impatient: [
      "Tareekh pe tareekh? Jaldi batao!",
      "10 second ho gaye, beta...",
      "Exam hall mein itna time nahi milega!",
    ],
    happy: [
      "Order! Order! Sahi jawab!",
      "7 Crore! Bilkul sahi!",
      "Wah bete, mauj kar di!",
    ],
    sad: [
      "Contempt of Court!",
      "Galat ho gaya bhai...",
      "Khatam, tata, bye-bye! Try again!",
    ],
  },
  defuser: {
    thinking: [
      "Haath kaamp rahe hain... code nikalo!",
      "Kaunsi wire kaatni hai? Jaldi solve karo!",
      "Stay calm, punch the exact digits...",
    ],
    impatient: [
      "Bhai fuse jal raha hai, jaldi!",
      "10 second nikal gaye! Code daalo!",
      "Red wire ya blue?! Hurry up!",
    ],
    happy: [
      "Wire cut! Bomb defused, legend!",
      "Phew! Bach gaye — 7 Crore speed!",
      "Zero panic, pure topper reflexes!",
    ],
    sad: [
      "DHAMAKA! Baal jal gaye bhai...",
      "Galat code! Shortcut trick dekho!",
      "Kaboom! Next bomb mein badla lena!",
    ],
  },
  professor: {
    thinking: [
      "Chashma seedha karo, dhyaan se dekho!",
      "BlackBook yaad hai ya bhool gaye?",
      "Read every word carefully, beta!",
    ],
    impatient: [
      "Class khatam hone wali hai, jaldi!",
      "10 second ho gaye! Answer bolo!",
      "Exam mein bell baj jayegi!",
    ],
    happy: [
      "Shabash! Full marks, beta!",
      "Ek dum accurate! Proud of you!",
      "SSC English topper material!",
    ],
    sad: [
      "Arey yaar! Chashma saaf karo!",
      "Galat! Memory hook note kar lo!",
      "Zero marks! Agle mein full laana!",
    ],
  },
  administrator: {
    thinking: [
      "Review the file like a District Magistrate...",
      "Practical, lawful, balanced decision lo!",
      "Public welfare first — evaluate calmly.",
    ],
    impatient: [
      "File pending hai, Officer! Sign fast!",
      "10 second ho gaye — public wait kar rahi hai!",
      "Decisive leader bano, jaldi choose karo!",
    ],
    happy: [
      "Shabash Officer! Clean administrative order!",
      "Textbook IAS logic — approved!",
      "Balanced & practical! Well done!",
    ],
    sad: [
      "File returned! Extreme action avoid karo!",
      "Logical trap mein phans gaye Officer!",
      "Re-check the assumption rule!",
    ],
  },
  detective: {
    thinking: [
      "Pattern dhoondo... clue saamne hai!",
      "Zoom in on the visual & shift rule!",
      "Every detail is a clue...",
    ],
    impatient: [
      "Suspect bhaag jayega, jaldi decode karo!",
      "10 second ho gaye, Sherlock!",
      "Vault lock jam hone se pehle tap karo!",
    ],
    happy: [
      "Case cracked! Pure Sherlock energy!",
      "Vault unlocked — gold recall!",
      "Ek dum sharp observation!",
    ],
    sad: [
      "Wrong trail! Clue dobara check karo!",
      "Locker jammed! Pattern dekh lo!",
      "Almost! Agla clue pakad lena!",
    ],
  },
};

function PersonaSvg({
  persona,
  mood,
}: {
  persona: MascotPersona;
  mood: MascotMood;
}) {
  const isH = mood === "happy";
  const isS = mood === "sad";
  const isI = mood === "impatient";

  const auraFill = isH
    ? "rgba(16,185,129,0.20)"
    : isS
    ? "rgba(239,68,68,0.20)"
    : isI
    ? "rgba(249,115,22,0.18)"
    : "rgba(226,232,240,0.08)";
  const auraStroke = isH
    ? "#10B981"
    : isS
    ? "#EF4444"
    : isI
    ? "#F97316"
    : "#3f3f46";

  return (
    <motion.svg
      viewBox="0 0 120 120"
      className="h-full w-full overflow-hidden"
      animate={
        isH
          ? { y: [0, -4, 0], rotate: [0, -3, 3, 0] }
          : isS
          ? { x: [0, -4, 4, -2, 0], rotate: [0, -4, 4, 0] }
          : isI
          ? { y: [0, -2, 0] }
          : { y: [0, -2, 0] }
      }
      transition={{
        duration: isI ? 0.65 : isH || isS ? 0.55 : 2.2,
        repeat: isH || isS ? 0 : Infinity,
        ease: "easeInOut",
      }}
    >
      <circle
        cx="60"
        cy="58"
        r="52"
        fill={auraFill}
        stroke={auraStroke}
        strokeWidth="2.5"
      />

      {/* Torso / Costume Base */}
      {persona === "defuser" ? (
        <path
          d="M25 106 C28 84, 42 78, 60 78 C78 78, 92 84, 95 106 Z"
          fill="#27272a"
          stroke="#F97316"
          strokeWidth="2.2"
        />
      ) : persona === "administrator" ? (
        <>
          <path
            d="M26 106 C28 84, 42 78, 60 78 C78 78, 92 84, 94 106 Z"
            fill="#1e293b"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <polygon points="55,80 60,96 65,80" fill="#F97316" />
        </>
      ) : persona === "professor" ? (
        <>
          <path
            d="M26 106 C28 84, 42 78, 60 78 C78 78, 92 84, 94 106 Z"
            fill="#3f2e21"
            stroke="#D4AF37"
            strokeWidth="2"
          />
          <polygon points="52,80 60,90 68,80" fill="#f8fafc" />
          <path d="M54 84 L60 88 L66 84" stroke="#E11D48" strokeWidth="2.5" fill="none" />
        </>
      ) : persona === "detective" ? (
        <>
          <path
            d="M26 106 C28 84, 42 78, 60 78 C78 78, 92 84, 94 106 Z"
            fill="#292524"
            stroke="#D4AF37"
            strokeWidth="2"
          />
          <path d="M44 82 L60 94 L76 82" stroke="#EAB308" strokeWidth="2" fill="none" />
        </>
      ) : (
        <>
          <path
            d="M26 106 C28 84, 42 78, 60 78 C78 78, 92 84, 94 106 Z"
            fill="#09090B"
            stroke="#52525b"
            strokeWidth="2"
          />
          <polygon points="52,79 60,92 68,79" fill="#f8fafc" />
          <rect x="55" y="88" width="4" height="14" rx="1.5" fill="#e2e8f0" />
          <rect x="61" y="88" width="4" height="14" rx="1.5" fill="#e2e8f0" />
        </>
      )}

      {/* Headgear / Hair per Persona */}
      {persona === "judge" && (
        <>
          <path
            d="M31 54 C28 32, 42 20, 60 20 C78 20, 92 32, 89 54 C92 63, 88 73, 81 74 C79 68, 80 56, 79 48 C72 42, 48 42, 41 48 C40 56, 41 68, 39 74 C32 73, 28 63, 31 54 Z"
            fill="#e2e8f0"
            stroke="#94a3b8"
            strokeWidth="2"
          />
          <circle cx="33" cy="56" r="6" fill="#cbd5e1" />
          <circle cx="87" cy="56" r="6" fill="#cbd5e1" />
        </>
      )}
      {persona === "defuser" && (
        <>
          <path
            d="M32 52 C32 28, 44 20, 60 20 C76 20, 88 28, 88 52 Z"
            fill="#3f3f46"
            stroke="#F97316"
            strokeWidth="2.5"
          />
          <rect
            x="38"
            y="34"
            width="44"
            height="12"
            rx="5"
            fill="#09090B"
            stroke="#EAB308"
            strokeWidth="1.5"
          />
        </>
      )}
      {persona === "professor" && (
        <>
          <path
            d="M32 50 C26 36, 36 22, 46 28 C52 18, 68 18, 74 28 C84 22, 94 36, 88 50 Z"
            fill="#cbd5e1"
            stroke="#64748b"
            strokeWidth="2"
          />
        </>
      )}
      {persona === "administrator" && (
        <path
          d="M38 46 C40 28, 80 28, 82 46 C74 40, 46 40, 38 46 Z"
          fill="#18181b"
          stroke="#52525b"
          strokeWidth="1.5"
        />
      )}
      {persona === "detective" && (
        <>
          <ellipse cx="60" cy="36" rx="28" ry="6" fill="#78350f" stroke="#D4AF37" strokeWidth="1.8" />
          <path d="M40 36 C42 22, 78 22, 80 36 Z" fill="#92400e" stroke="#D4AF37" strokeWidth="1.8" />
        </>
      )}

      {/* Face */}
      <circle cx="60" cy="56" r="21" fill="#f5c6a5" />

      {/* Eyes */}
      {isH ? (
        <>
          <path d="M47 53 Q52 47 57 53" fill="none" stroke="#09090B" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M63 53 Q68 47 73 53" fill="none" stroke="#09090B" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="46" cy="61" r="3.5" fill="#fb7185" opacity="0.55" />
          <circle cx="74" cy="61" r="3.5" fill="#fb7185" opacity="0.55" />
        </>
      ) : isS ? (
        <>
          <path d="M48 50 L55 56 M55 50 L48 56" stroke="#09090B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M65 50 L72 56 M72 50 L65 56" stroke="#09090B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M78 44 Q82 49 78 53 Q74 49 78 44 Z" fill="#38bdf8" />
        </>
      ) : (
        <>
          <circle cx="52" cy="53" r="3" fill="#09090B" />
          <circle cx="68" cy="53" r="3" fill="#09090B" />
          <circle cx="53" cy="52" r="1" fill="#fff" />
          <circle cx="69" cy="52" r="1" fill="#fff" />
          {isI && (
            <>
              <path d="M46 46 L57 49" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M74 46 L63 49" stroke="#334155" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}
        </>
      )}

      {/* Professor Glasses */}
      {persona === "professor" && (
        <>
          <circle cx="52" cy="53" r="6.5" fill="none" stroke="#EAB308" strokeWidth="2" />
          <circle cx="68" cy="53" r="6.5" fill="none" stroke="#EAB308" strokeWidth="2" />
          <line x1="58.5" y1="53" x2="61.5" y2="53" stroke="#EAB308" strokeWidth="2" />
        </>
      )}

      {/* Defuser Sweat Drop */}
      {persona === "defuser" && !isH && (
        <path d="M79 47 Q83 52 79 56 Q75 52 79 47 Z" fill="#38bdf8" />
      )}

      {/* Mouth */}
      {isH ? (
        <path d="M53 65 Q60 73 67 65 Z" fill="#9f1239" stroke="#09090B" strokeWidth="1.5" />
      ) : isS ? (
        <path d="M53 69 Q60 63 67 69" fill="none" stroke="#09090B" strokeWidth="2.4" strokeLinecap="round" />
      ) : isI ? (
        <line x1="54" y1="67" x2="66" y2="67" stroke="#09090B" strokeWidth="2.3" strokeLinecap="round" />
      ) : (
        <path d="M56 66 Q60 68 64 66" fill="none" stroke="#09090B" strokeWidth="2" strokeLinecap="round" />
      )}

      {/* Desk / Bench */}
      <rect x="18" y="99" width="84" height="10" rx="4" fill="#92400e" />
      <rect x="22" y="99" width="76" height="3" rx="1.5" fill="#D4AF37" />

      {/* Persona Prop (clipped safely inside 120x120) */}
      {persona === "judge" && (
        <g transform={isS ? "translate(0 5) rotate(-72 88 94)" : "rotate(-6 88 94)"}>
          <rect x="85" y="72" width="4.5" height="24" rx="2" fill="#F97316" />
          <rect x="77" y="67" width="20" height="8.5" rx="2.5" fill="#78350f" />
          <rect x="80" y="69" width="14" height="2.5" rx="1" fill="#EAB308" />
        </g>
      )}
      {persona === "detective" && (
        <g transform="translate(82 72)">
          <circle cx="8" cy="8" r="7" fill="rgba(234,179,8,0.22)" stroke="#EAB308" strokeWidth="2.2" />
          <line x1="13" y1="13" x2="19" y2="20" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {persona === "defuser" && (
        <g transform="translate(82 76)">
          <line x1="2" y1="18" x2="12" y2="4" stroke="#E11D48" strokeWidth="3" strokeLinecap="round" />
          <line x1="14" y1="18" x2="4" y2="4" stroke="#F97316" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {persona === "administrator" && (
        <rect x="76" y="88" width="22" height="11" rx="2" fill="#EAB308" stroke="#09090B" strokeWidth="1.5" />
      )}

      {isH && (
        <>
          <path d="M20 30 L22.5 23 L25 30 L32 32.5 L25 35 L22.5 42 L20 35 L13 32.5 Z" fill="#EAB308" />
          <path d="M96 24 L98 18 L100 24 L106 26 L100 28 L98 34 L96 28 L90 26 Z" fill="#F97316" />
        </>
      )}
    </motion.svg>
  );
}

export function MascotStage({
  persona,
  mood,
  reactionTick,
  customLine,
}: MascotStageProps) {
  const [failedAssets, setFailedAssets] = useState<Record<string, boolean>>({});

  // Ordered candidate media paths: MP4 video first, then GIF, then SVG fallback.
  const mediaCandidates = useMemo(() => {
    const base = `/assets/mascots/${persona}`;
    if (mood === "impatient") {
      const variant = (reactionTick % 2) + 1;
      return [
        { type: "video" as const, src: `${base}/impatient-${variant}.mp4` },
        { type: "video" as const, src: `${base}/impatient.mp4` },
        { type: "image" as const, src: `${base}/impatient-${variant}.gif` },
        { type: "image" as const, src: `${base}/impatient.gif` },
      ];
    }
    return [
      { type: "video" as const, src: `${base}/${mood}.mp4` },
      { type: "image" as const, src: `${base}/${mood}.gif` },
    ];
  }, [persona, mood, reactionTick]);

  const activeMedia = mediaCandidates.find((m) => !failedAssets[m.src]);

  const lines = PERSONA_LINES[persona][mood];
  const line =
    customLine || lines[Math.abs(reactionTick + mood.length) % lines.length];
  const badge = PERSONA_BADGES[persona][mood];

  const isH = mood === "happy";
  const isS = mood === "sad";
  const isI = mood === "impatient";

  const frameBorderCls = isH
    ? "border-[#10B981]/35 shadow-[0_0_24px_-10px_rgba(16,185,129,0.35)]"
    : isS
    ? "border-[#EF4444]/35 shadow-[0_0_24px_-10px_rgba(239,68,68,0.35)]"
    : isI
    ? "border-[#F97316]/35 shadow-[0_0_24px_-10px_rgba(249,115,22,0.35)]"
    : "border-white/10";

  const badgeCls = isH
    ? "border-[#10B981]/40 bg-[#09090B]/80 text-[#10B981]"
    : isS
    ? "border-[#EF4444]/40 bg-[#09090B]/80 text-[#EF4444]"
    : isI
    ? "border-[#F97316]/40 bg-[#09090B]/80 text-[#F97316]"
    : "border-white/15 bg-[#09090B]/80 text-[#94A3B8]";

  const bubbleCls = isH
    ? "border-[#10B981]/40 bg-[#09090B]/85 text-emerald-200"
    : isS
    ? "border-[#EF4444]/40 bg-[#09090B]/85 text-red-200"
    : isI
    ? "border-[#F97316]/40 bg-[#09090B]/85 text-orange-200"
    : "border-white/12 bg-[#09090B]/85 text-[#E2E8F0]";

  const markFailed = (src: string) => {
    setFailedAssets((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  return (
    <div
      className={`relative w-full shrink-0 overflow-hidden rounded-2xl border bg-[#09090B] transition-colors duration-300 ${frameBorderCls}`}
    >
      {/* Centered 16:9 Stage capped in height so question & options fit on 1 screen */}
      <div className="relative mx-auto aspect-video h-[136px] max-w-full overflow-hidden bg-[#09090B] sm:h-[158px]">
        {activeMedia?.type === "video" ? (
          <video
            key={activeMedia.src}
            src={activeMedia.src}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onError={() => markFailed(activeMedia.src)}
            className="h-full w-full object-cover object-center"
          />
        ) : activeMedia?.type === "image" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={activeMedia.src}
            src={activeMedia.src}
            alt={`${persona} ${mood}`}
            onError={() => markFailed(activeMedia.src)}
            className="h-full w-full object-cover object-center"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,#18181b_0%,#09090B_75%)]">
            <div className="h-24 w-24 sm:h-28 sm:w-28">
              <PersonaSvg persona={persona} mood={mood} />
            </div>
          </div>
        )}

        {/* Seamless Obsidian (#09090B) Edge Blending on all 4 sides */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,#09090B_95%)]" />
      </div>

      {/* Bottom Scrim + Overlaid Compact Speech Pill */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#09090B] via-[#09090B]/70 to-transparent" />

      <span
        className={`absolute left-2.5 top-2 z-10 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-extrabold tracking-wider backdrop-blur-md ${badgeCls}`}
      >
        {badge}
      </span>

      <motion.div
        key={`${persona}-${mood}-${reactionTick}`}
        initial={{ opacity: 0, y: 3 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className={`absolute inset-x-2.5 bottom-2 z-10 truncate rounded-xl border px-3 py-1 text-center text-[11px] font-medium backdrop-blur-md sm:text-xs ${bubbleCls}`}
      >
        &ldquo;{line}&rdquo;
      </motion.div>
    </div>
  );
}