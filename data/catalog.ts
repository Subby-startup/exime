export type GameModeId =
  | "polity-core"
  | "visual-recall"
  | "bomb-defuser"
  | "locker-crack"
  | "admin-roleplay"
  | "visual-idiom";

export type MascotPersona =
  | "judge"
  | "defuser"
  | "professor"
  | "administrator"
  | "detective";

export type EmblemName =
  | "scales"
  | "scroll"
  | "gavel"
  | "bomb"
  | "vault"
  | "briefcase"
  | "sparkle"
  | "music"
  | "crown"
  | "calculator"
  | "book"
  | "compass";

export interface ModeIntroMeta {
  modeId: GameModeId;
  title: string;
  badge: string;
  headline: string;
  scienceSummary: string;
  bullets: string[];
  ctaLabel: string;
  persona: MascotPersona;
}

export interface PolityPairQuestion {
  id: string;
  type: "pair-match";
  examTag: string;
  prompt: string;
  pairs: { id: string; left: string; right: string }[];
  explanation: string;
}

export interface PolityFillQuestion {
  id: string;
  type: "fill-blank";
  examTag: string;
  prompt: string;
  sentenceBefore: string;
  sentenceAfter: string;
  answer: string;
  options: string[];
  explanation: string;
}

export interface PolitySwipeQuestion {
  id: string;
  type: "rapid-swipe";
  examTag: string;
  prompt: string;
  statement: string;
  isTrue: boolean;
  explanation: string;
}

export type PolityQuestion =
  | PolityPairQuestion
  | PolityFillQuestion
  | PolitySwipeQuestion;

export interface VisualRecallQuestion {
  id: string;
  examTag: string;
  title: string;
  state: string;
  category: "Folk Dance" | "Classical Dance" | "Festival";
  visualSlug: string;
  mediaUrl?: string;
  youtubeId?: string;
  visualCue: string;
  questionPrompt: string;
  danceOptions: string[];
  stateOptions: string[];
  factCard: {
    origin: string;
    instrumentsCostume: string;
    famousExponents: string;
    examTip: string;
  };
}

export interface BombDefuserQuestion {
  id: string;
  examTag: string;
  equation: string;
  hintLabel: string;
  answerCode: string;
  timeLimitSec: number;
  shortcutTrick: string;
}

export interface LockerCrackQuestion {
  id: string;
  examTag: string;
  exampleIn: string;
  exampleOut: string;
  targetWord: string;
  answerCode: string;
  patternRule: string;
  explanation: string;
}

export interface AdminRoleplayQuestion {
  id: string;
  examTag: string;
  caseTitle: string;
  statement: string;
  questionType: "Course of Action" | "Implicit Assumption" | "Strong Argument";
  options: { id: string; label: string; tag: string }[];
  correctOptionId: string;
  mascotReaction: string;
  examLogic: string;
}

export interface VisualIdiomQuestion {
  id: string;
  subMode: "idiom" | "vocab";
  examTag: string;
  slug: string;
  imageUrl?: string;
  imagePath?: string;
  idiomOrWord: string;
  literalSceneHint?: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  memoryHook: string;
}

export type TopicQuestionData =
  | { mode: "polity-core"; items: PolityQuestion[] }
  | { mode: "visual-recall"; items: VisualRecallQuestion[] }
  | { mode: "bomb-defuser"; items: BombDefuserQuestion[] }
  | { mode: "locker-crack"; items: LockerCrackQuestion[] }
  | { mode: "admin-roleplay"; items: AdminRoleplayQuestion[] }
  | { mode: "visual-idiom"; items: VisualIdiomQuestion[] };

export interface ExamTopic {
  id: string;
  subjectId: string;
  title: string;
  subtitle: string;
  modeBadge: string;
  gameMode: GameModeId;
  persona: MascotPersona;
  emblem: EmblemName;
  imageUrl: string;
  gradient: string;
  xpReward: number;
  heartFree: boolean;
  isPro: boolean;
  comingSoon?: boolean;
  questionCount: number;
  data?: TopicQuestionData;
}

export interface ExamSubject {
  id: string;
  name: string;
  tagline: string;
  topics: ExamTopic[];
}

export interface HeroSlide {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  actionType: "route" | "pro-modal";
  imageUrl: string;
  gradient: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-bomb-defuser",
    tag: "FEATURED GAME MODE",
    title: "Math Bomb Defuser",
    subtitle:
      "Crack SSC simplification codes on a custom LED keypad before the 20-second fuse blows.",
    ctaLabel: "Defuse Now",
    ctaHref: "/play/quant-bomb-defuser",
    actionType: "route",
    imageUrl: "/assets/banners/slide-1.svg",
    gradient: "from-orange-600/35 via-[#1c130d] to-[#09090B]",
  },
  {
    id: "slide-polity-judge",
    tag: "LIVE FREE TRIAL • JUDGE MODE",
    title: "Indian Polity with Judge Sahab",
    subtitle:
      "Articles, Writs & Amendments with real-time courtroom reactions and Hinglish meme SFX.",
    ctaLabel: "Play Free Trial",
    ctaHref: "/play/polity-articles-writs",
    actionType: "route",
    imageUrl: "/assets/banners/slide-2.svg",
    gradient: "from-amber-600/30 via-[#1a1410] to-[#09090B]",
  },
  {
    id: "slide-pro-pass",
    tag: "PRO PASS LAUNCH OFFER",
    title: "Unlock All Subjects & Unlimited Hearts — ₹199/yr",
    subtitle:
      "100% ad-free forever. Full PYQ vaults across Polity, Static GK, Quant, Reasoning & English.",
    ctaLabel: "Unlock Pro Pass",
    ctaHref: "#pro",
    actionType: "pro-modal",
    imageUrl: "/assets/banners/slide-3.svg",
    gradient: "from-yellow-500/30 via-[#1b170b] to-[#09090B]",
  },
];

export const MODE_INTROS: Record<GameModeId, ModeIntroMeta> = {
  "polity-core": {
    modeId: "polity-core",
    title: "Polity Core • Judge Mode",
    badge: "ACTIVE RECALL + REPLAY",
    headline: "Why Active Interleaving Beats Passive Reading",
    scienceSummary:
      "Mixing Article matching, fill-in-the-blank, and rapid True/False swipes forces retrieval from memory—locking in Constitutional Articles 2.4x faster than re-reading Laxmikanth notes.",
    bullets: [
      "Wrong PYQs automatically re-queue at the end of the drill until mastered.",
      "Judge Sahab reacts in real time if you stall past 10 seconds.",
    ],
    ctaLabel: "Enter Courtroom",
    persona: "judge",
  },
  "visual-recall": {
    modeId: "visual-recall",
    title: "Visual Culture Recall",
    badge: "DUAL-CODING MEMORY",
    headline: "Why Visual Cues Lock Static GK Forever",
    scienceSummary:
      "Pairing Folk Dance costumes, rhythm cues, and festival imagery with their State creates dual visual-verbal memory anchors—stopping last-minute exam confusion between similar states.",
    bullets: [
      "Identify both the dance/festival and its state to earn full mastery.",
      "Unlock an expandable Memory Fact Card with exponents & SSC exam tips.",
    ],
    ctaLabel: "Start Visual Recall",
    persona: "detective",
  },
  "bomb-defuser": {
    modeId: "bomb-defuser",
    title: "Math Bomb Defuser",
    badge: "TIMED PRESSURE CONDITIONING",
    headline: "Why a 20-Second Fuse Kills Exam Hall Panic",
    scienceSummary:
      "SSC & Railway Quant isn't about hard math—it's about calculation accuracy under ticking-clock stress. Training on a built-in numeric keypad builds automatic mental-math reflexes.",
    bullets: [
      "Solve the simplification equation to punch the exact 2–4 digit code.",
      "Every question reveals a 5-second mental shortcut trick after defusal.",
    ],
    ctaLabel: "Arm the Timer",
    persona: "defuser",
  },
  "locker-crack": {
    modeId: "locker-crack",
    title: "Alphanumeric Locker Crack",
    badge: "PATTERN RECOGNITION",
    headline: "Why Decoding Vaults Trains Instant Shift Vision",
    scienceSummary:
      "Coding-Decoding questions appear in every single SSC & RRB shift. Pinning a worked example above an interactive dial trains your brain to spot +1/-2/reverse-pair shifts in under 8 seconds.",
    bullets: [
      "Decode the pinned example (like CAT → DBU) to find the shift rule.",
      "Tap letters on the metallic dial to swing the gold vault door open.",
    ],
    ctaLabel: "Crack the Vault",
    persona: "detective",
  },
  "admin-roleplay": {
    modeId: "admin-roleplay",
    title: "IAS Critical Reasoning",
    badge: "DECISION SIMULATION",
    headline: "Why Roleplaying as DM Fixes Logical Traps",
    scienceSummary:
      "Aspirants lose marks in Course of Action & Assumption questions by picking emotional or extreme options. Stepping into an IAS officer's chair enforces practical, constitutional, balanced logic.",
    bullets: [
      "Evaluate real administrative dilemmas under exam-grade constraints.",
      "Get instant character feedback plus the exact SSC/PCS elimination rule.",
    ],
    ctaLabel: "Take the Chair",
    persona: "administrator",
  },
  "visual-idiom": {
    modeId: "visual-idiom",
    title: "Visual Idioms & Vocab",
    badge: "LITERAL-TO-FIGURATIVE LINK",
    headline: "Why Literal Cartoons Double Idiom Retention",
    scienceSummary:
      "Dual-coding absurd literal visuals with figurative meanings boosts long-term English recall by 2x compared to cramming BlackBook PDF lists—plus fast Synonym/Antonym hooks lock in vocab.",
    bullets: [
      "Decode funny literal illustrations to pick the true SSC idiom meaning.",
      "Switch smoothly into rapid Synonym/Antonym chip rounds with memory hooks.",
    ],
    ctaLabel: "Start Idiom Sprint",
    persona: "professor",
  },
};

export const HEART_RECOVERY_QUESTIONS: PolityQuestion[] = [
  {
    id: "rec-1",
    type: "fill-blank",
    examTag: "Heart Recovery • Polity",
    prompt: "Complete 3 quick PYQs to earn +1 Heart:",
    sentenceBefore: "The Constituent Assembly adopted the Constitution on 26 November ",
    sentenceAfter: ".",
    answer: "1949",
    options: ["1946", "1947", "1949", "1950"],
    explanation: "Adopted on 26 Nov 1949 (Constitution Day) and enforced on 26 Jan 1950.",
  },
  {
    id: "rec-2",
    type: "rapid-swipe",
    examTag: "Heart Recovery • Polity",
    prompt: "Quick check — True or False?",
    statement: "Articles 20 and 21 can NEVER be suspended, even during a National Emergency.",
    isTrue: true,
    explanation: "After the 44th Amendment Act (1978), Articles 20 and 21 are non-suspendable.",
  },
  {
    id: "rec-3",
    type: "fill-blank",
    examTag: "Heart Recovery • Polity",
    prompt: "Final review to restore +1 Heart:",
    sentenceBefore: "High Courts issue constitutional writs under Article ",
    sentenceAfter: ".",
    answer: "226",
    options: ["32", "124", "226", "324"],
    explanation: "Supreme Court issues writs under Art 32; High Courts have wider writ jurisdiction under Art 226.",
  },
];

export const EXAM_CATALOG: ExamSubject[] = [
  {
    id: "indian-polity",
    name: "Indian Polity",
    tagline: "Judge Mode • Articles, Writs, Amendments & Parliament",
    topics: [
      {
        id: "polity-articles-writs",
        subjectId: "indian-polity",
        title: "Fundamental Rights & Writs",
        subtitle: "Art 14–32, Borrowed Features & 5 Writs",
        modeBadge: "JUDGE MODE",
        gameMode: "polity-core",
        persona: "judge",
        emblem: "gavel",
        imageUrl: "/assets/posters/polity-articles-writs.svg",
        gradient: "from-orange-600/30 via-[#1f1612] to-[#141417]",
        xpReward: 70,
        heartFree: true,
        isPro: false,
        questionCount: 5,
        data: {
          mode: "polity-core",
          items: [
            {
              id: "pol-1",
              type: "fill-blank",
              examTag: "SSC CGL PYQ • Polity",
              prompt: "Tap the correct Article to complete the constitutional rule:",
              sentenceBefore: "Article ",
              sentenceAfter: " of the Indian Constitution abolishes Untouchability and forbids its practice in any form.",
              answer: "17",
              options: ["14", "17", "19", "21"],
              explanation: "Article 17 (Right to Equality) abolishes untouchability and makes its practice a punishable offence.",
            },
            {
              id: "pol-2",
              type: "rapid-swipe",
              examTag: "RRB NTPC PYQ • Polity",
              prompt: "Swipe right for TRUE or left for FALSE:",
              statement: "Dr. B.R. Ambedkar called Article 32 the 'Heart and Soul of the Indian Constitution'.",
              isTrue: true,
              explanation: "Article 32 grants the Right to Constitutional Remedies, letting citizens move the Supreme Court directly.",
            },
            {
              id: "pol-3",
              type: "pair-match",
              examTag: "SSC CGL PYQ • Writs",
              prompt: "Match each Constitutional Writ with its exact literal meaning:",
              pairs: [
                { id: "w1", left: "Habeas Corpus", right: "To have the body" },
                { id: "w2", left: "Mandamus", right: "We command" },
                { id: "w3", left: "Quo Warranto", right: "By what authority" },
                { id: "w4", left: "Certiorari", right: "To be certified / quash" },
              ],
              explanation: "The 5 writs under Article 32 (Supreme Court) and Article 226 (High Courts) are top-frequency SSC PYQs.",
            },
            {
              id: "pol-4",
              type: "fill-blank",
              examTag: "State PCS PYQ • Polity",
              prompt: "Identify the landmark Preamble amendment:",
              sentenceBefore: "The words 'Socialist', 'Secular', and 'Integrity' were inserted by the ",
              sentenceAfter: " Amendment Act, 1976.",
              answer: "42nd",
              options: ["42nd", "44th", "73rd", "86th"],
              explanation: "The 42nd Amendment (1976), known as the 'Mini-Constitution', amended the Preamble for the only time.",
            },
            {
              id: "pol-5",
              type: "rapid-swipe",
              examTag: "SSC CHSL PYQ • Polity",
              prompt: "Check this Emergency trap statement:",
              statement: "Articles 20 and 21 can be suspended by Presidential order during a National Emergency.",
              isTrue: false,
              explanation: "After the 44th Amendment (1978), Articles 20 and 21 can NEVER be suspended even during Emergency.",
            },
          ],
        },
      },
      {
        id: "polity-constitution-making",
        subjectId: "indian-polity",
        title: "Making of the Constitution",
        subtitle: "Assembly, Schedules & Borrowed Sources",
        modeBadge: "JUDGE MODE",
        gameMode: "polity-core",
        persona: "judge",
        emblem: "scroll",
        imageUrl: "/assets/posters/polity-constitution-making.svg",
        gradient: "from-amber-600/25 via-[#1c1510] to-[#141417]",
        xpReward: 75,
        heartFree: false,
        isPro: false,
        questionCount: 4,
        data: {
          mode: "polity-core",
          items: [
            {
              id: "pm-1",
              type: "pair-match",
              examTag: "SSC CGL PYQ • Sources",
              prompt: "Match each borrowed constitutional feature to its source country:",
              pairs: [
                { id: "s1", left: "Fundamental Rights", right: "USA" },
                { id: "s2", left: "Parliamentary System", right: "UK" },
                { id: "s3", left: "DPSP", right: "Ireland" },
                { id: "s4", left: "Emergency FR Suspension", right: "Germany (Weimar)" },
              ],
              explanation: "Borrowed features are repeated across nearly every SSC CGL, CHSL, and RRB NTPC shift.",
            },
            {
              id: "pm-2",
              type: "fill-blank",
              examTag: "State PCS PYQ",
              prompt: "Complete the Drafting Committee fact:",
              sentenceBefore: "The Drafting Committee chaired by Dr. B.R. Ambedkar had ",
              sentenceAfter: " members in total.",
              answer: "7",
              options: ["5", "7", "9", "11"],
              explanation: "Formed on 29 August 1947, the 7-member Drafting Committee prepared the final constitutional draft.",
            },
            {
              id: "pm-3",
              type: "rapid-swipe",
              examTag: "RRB Group D PYQ",
              prompt: "Verify this Constituent Assembly fact:",
              statement: "Dr. Sachchidananda Sinha was the first temporary President of the Constituent Assembly.",
              isTrue: true,
              explanation: "He chaired the first sitting on 9 Dec 1946 before Dr. Rajendra Prasad became permanent President.",
            },
            {
              id: "pm-4",
              type: "fill-blank",
              examTag: "SSC MTS PYQ",
              prompt: "Select the exact amendment that inserted Right to Education:",
              sentenceBefore: "Article 21A (Free & Compulsory Education for ages 6–14) was added by the ",
              sentenceAfter: " Amendment Act, 2002.",
              answer: "86th",
              options: ["42nd", "61st", "73rd", "86th"],
              explanation: "The 86th Amendment (2002) inserted Article 21A and added the 11th Fundamental Duty under Art 51A(k).",
            },
          ],
        },
      },
      {
        id: "polity-parliament-pro",
        subjectId: "indian-polity",
        title: "Parliament & President",
        subtitle: "Money Bills, Ordinances & Impeachment",
        modeBadge: "PRO",
        gameMode: "polity-core",
        persona: "judge",
        emblem: "crown",
        imageUrl: "/assets/posters/polity-parliament-pro.svg",
        gradient: "from-yellow-600/20 via-[#181611] to-[#141417]",
        xpReward: 90,
        heartFree: false,
        isPro: true,
        comingSoon: true,
        questionCount: 6,
      },
    ],
  },
  {
    id: "static-gk",
    name: "Static GK",
    tagline: "Visual Recall • Folk Dances, Festivals & Heritage",
    topics: [
      {
        id: "gk-dances-festivals",
        subjectId: "static-gk",
        title: "Folk Dances & Festivals",
        subtitle: "Visual Costumes, States & Exponents",
        modeBadge: "VISUAL RECALL",
        gameMode: "visual-recall",
        persona: "detective",
        emblem: "music",
        imageUrl: "/assets/posters/gk-dances-festivals.svg",
        gradient: "from-yellow-500/30 via-[#1c170e] to-[#141417]",
        xpReward: 80,
        heartFree: true,
        isPro: false,
        questionCount: 5,
        data: {
          mode: "visual-recall",
          items: [
            {
              id: "vr-1",
              examTag: "SSC CGL PYQ • Culture",
              title: "Bihu",
              state: "Assam",
              category: "Folk Dance",
              visualSlug: "bihu",
              mediaUrl: "/assets/dances/bihu.webp",
              youtubeId: "x2m0iG4y3wM",
              visualCue: "Red-and-white Muga silk Mekhela Chador, Dhol & Pepa buffalo-horn pipe during Rongali harvest.",
              questionPrompt: "Identify this harvest dance and its origin state:",
              danceOptions: ["Bihu", "Garba", "Lavani", "Ghoomar"],
              stateOptions: ["Assam", "Gujarat", "Rajasthan", "Manipur"],
              factCard: {
                origin: "Assam — celebrated 3 times a year (Bohag/Rongali, Kati/Kongali, Magh/Bhogali).",
                instrumentsCostume: "Muga silk Mekhela Chador, Gamusa; Dhol, Pepa (buffalo horn), Gogona & Taal.",
                famousExponents: "Khagen Mahanta, Pratima Barua Pandey (folk icons of Assam).",
                examTip: "SSC favourite: 'Rongali Bihu' marks the Assamese New Year in mid-April.",
              },
            },
            {
              id: "vr-2",
              examTag: "RRB NTPC PYQ • Classical",
              title: "Kathakali",
              state: "Kerala",
              category: "Classical Dance",
              visualSlug: "kathakali",
              mediaUrl: "/assets/dances/kathakali.webp",
              youtubeId: "G7lT3l7P0hM",
              visualCue: "Dramatic emerald-green painted face (Pacha), towering gold crown (Kireedam) & expressive eye mudras.",
              questionPrompt: "Which classical dance-drama and state does this iconic attire represent?",
              danceOptions: ["Kathakali", "Kuchipudi", "Odissi", "Sattriya"],
              stateOptions: ["Kerala", "Tamil Nadu", "Andhra Pradesh", "Odisha"],
              factCard: {
                origin: "Kerala (17th century) — 'Story-Play' blending dance, music, and Ramayana/Mahabharata mime.",
                instrumentsCostume: "Pacha (green) for noble heroes, Kathi (knife) for villains; Chenda & Maddalam drums.",
                famousExponents: "Kalamandalam Gopi, Guru Kunchu Kurup, Rita Ganguly.",
                examTip: "Never confuse with Mohiniyattam (also Kerala, solo graceful white-and-gold Kasavu saree).",
              },
            },
            {
              id: "vr-3",
              examTag: "SSC CHSL PYQ • Festival",
              title: "Hornbill Festival",
              state: "Nagaland",
              category: "Festival",
              visualSlug: "hornbill",
              mediaUrl: "/assets/dances/hornbill.webp",
              youtubeId: "7p0B2Y6N5iU",
              visualCue: "Feathered tribal headgear, ceremonial spears, crimson shawls & booming log drums at Kisama Heritage Village.",
              questionPrompt: "Name this 'Festival of Festivals' and the state that hosts it every December:",
              danceOptions: ["Hornbill Festival", "Losar", "Wangala", "Chapchar Kut"],
              stateOptions: ["Nagaland", "Mizoram", "Meghalaya", "Arunachal Pradesh"],
              factCard: {
                origin: "Nagaland — held annually from 1–10 December at Kisama Heritage Village near Kohima.",
                instrumentsCostume: "16 major Naga tribes in woven warrior shawls, hornbill feathers & carved log drums.",
                famousExponents: "Organized by Nagaland State Tourism & Art & Culture Dept since 2000.",
                examTip: "1 Dec is Nagaland Statehood Day — SSC repeatedly asks 'Festival of Festivals = Hornbill'.",
              },
            },
            {
              id: "vr-4",
              examTag: "SSC MTS PYQ • Folk Dance",
              title: "Ghoomar",
              state: "Rajasthan",
              category: "Folk Dance",
              visualSlug: "ghoomar",
              mediaUrl: "/assets/dances/ghoomar.webp",
              youtubeId: "qA9R1s3k2jL",
              visualCue: "Mesmerizing concentric twirls in wide mirror-work Ghagra skirts and sheer veil (Odhni) in desert palaces.",
              questionPrompt: "Identify this swirling royal folk dance and its state:",
              danceOptions: ["Ghoomar", "Rouf", "Bhangra", "Fugdi"],
              stateOptions: ["Rajasthan", "Gujarat", "Madhya Pradesh", "Haryana"],
              factCard: {
                origin: "Originally performed by the Bhil tribe to worship Goddess Saraswati, later adopted by Rajput royalty.",
                instrumentsCostume: "Flared colourful Ghagra, Choli & Odhni; Dholak, Nagara & Manganiyar folk vocals.",
                famousExponents: "Popularized globally by Rajasthani folk troupes and Kalbeliya-adjacent ensembles.",
                examTip: "Pair in memory: Ghoomar + Kalbeliya (UNESCO Intangible Heritage) = both Rajasthan.",
              },
            },
            {
              id: "vr-5",
              examTag: "State PCS PYQ • Folk Dance",
              title: "Lavani",
              state: "Maharashtra",
              category: "Folk Dance",
              visualSlug: "lavani",
              mediaUrl: "/assets/dances/lavani.webp",
              youtubeId: "mN2p8R4v1kQ",
              visualCue: "9-yard Nauvari saree, heavy brass Ghungroo anklets & rapid footwork synchronized to fast Dholki beats.",
              questionPrompt: "Spot this high-tempo folk dance and its state:",
              danceOptions: ["Lavani", "Yakshagana", "Chhau", "Koli"],
              stateOptions: ["Maharashtra", "Karnataka", "Goa", "Jharkhand"],
              factCard: {
                origin: "Maharashtra — derived from 'Lavanya' (beauty), historically performed to energize Maratha soldiers.",
                instrumentsCostume: "9-yard Nauvari saree, crescent bindi, heavy Ghungroo; Dholki percussion is the heartbeat.",
                famousExponents: "Sulochana Chavan ('Queen of Lavani', Padma Shri 2022), Yamunabai Waikar.",
                examTip: "Remember: Tamasha theatre + Lavani dance = Maharashtra.",
              },
            },
          ],
        },
      },
      {
        id: "gk-national-parks-pro",
        subjectId: "static-gk",
        title: "National Parks & Biosphere",
        subtitle: "Jim Corbett to Kaziranga Map Drill",
        modeBadge: "PRO",
        gameMode: "visual-recall",
        persona: "detective",
        emblem: "compass",
        imageUrl: "/assets/posters/gk-national-parks-pro.svg",
        gradient: "from-orange-500/20 via-[#1a1410] to-[#141417]",
        xpReward: 85,
        heartFree: false,
        isPro: true,
        comingSoon: true,
        questionCount: 6,
      },
    ],
  },
  {
    id: "quantitative-aptitude",
    name: "Quantitative Aptitude",
    tagline: "Bomb Defuser • Timed Simplification & Speed Math",
    topics: [
      {
        id: "quant-bomb-defuser",
        subjectId: "quantitative-aptitude",
        title: "Simplification Bomb Defuser",
        subtitle: "20s Fuse • Punch the Exact LED Code",
        modeBadge: "BOMB DEFUSER",
        gameMode: "bomb-defuser",
        persona: "defuser",
        emblem: "bomb",
        imageUrl: "/assets/posters/quant-bomb-defuser.svg",
        gradient: "from-orange-600/35 via-[#1f1210] to-[#141417]",
        xpReward: 90,
        heartFree: true,
        isPro: false,
        questionCount: 5,
        data: {
          mode: "bomb-defuser",
          items: [
            {
              id: "bd-1",
              examTag: "SSC CGL • Speed Math",
              equation: "25% of 480 + 15²",
              hintLabel: "3-digit defusal code",
              answerCode: "345",
              timeLimitSec: 20,
              shortcutTrick: "25% = 1/4, so 480 ÷ 4 = 120. Add 15² (225) → 120 + 225 = 345.",
            },
            {
              id: "bd-2",
              examTag: "RRB NTPC • BODMAS",
              equation: "(18 × 12) − √144",
              hintLabel: "3-digit defusal code",
              answerCode: "204",
              timeLimitSec: 20,
              shortcutTrick: "Split 18 × 12 = 18 × 10 + 18 × 2 = 180 + 36 = 216. Subtract √144 (12) → 204.",
            },
            {
              id: "bd-3",
              examTag: "SSC CHSL • Fractions",
              equation: "12.5% of 640 + 17 × 4",
              hintLabel: "3-digit defusal code",
              answerCode: "148",
              timeLimitSec: 20,
              shortcutTrick: "12.5% = 1/8, so 640 ÷ 8 = 80. Then 17 × 4 = 68. Total = 80 + 68 = 148.",
            },
            {
              id: "bd-4",
              examTag: "RRB Group D • Squares",
              equation: "19² − 11²",
              hintLabel: "3-digit defusal code",
              answerCode: "240",
              timeLimitSec: 20,
              shortcutTrick: "Use a² − b² = (a+b)(a−b) → (19 + 11)(19 − 11) = 30 × 8 = 240 in 2 seconds!",
            },
            {
              id: "bd-5",
              examTag: "SSC CGL • Percentage",
              equation: "37.5% of 240 + 45",
              hintLabel: "3-digit defusal code",
              answerCode: "135",
              timeLimitSec: 20,
              shortcutTrick: "37.5% = 3/8. So (240 ÷ 8) × 3 = 30 × 3 = 90. Add 45 → 135.",
            },
          ],
        },
      },
      {
        id: "quant-profit-loss-pro",
        subjectId: "quantitative-aptitude",
        title: "Profit, Loss & Discount",
        subtitle: "Dishonest Shopkeeper & MP-CP Ratios",
        modeBadge: "PRO",
        gameMode: "bomb-defuser",
        persona: "professor",
        emblem: "calculator",
        imageUrl: "/assets/posters/quant-profit-loss-pro.svg",
        gradient: "from-yellow-600/20 via-[#19160f] to-[#141417]",
        xpReward: 95,
        heartFree: false,
        isPro: true,
        comingSoon: true,
        questionCount: 6,
      },
    ],
  },
  {
    id: "reasoning",
    name: "Reasoning",
    tagline: "Alphanumeric Vaults & IAS Critical Reasoning Roleplay",
    topics: [
      {
        id: "reasoning-locker-crack",
        subjectId: "reasoning",
        title: "Alphanumeric Locker Crack",
        subtitle: "Decode Letter Shifts & Crack the Gold Vault",
        modeBadge: "LOCKER CRACK",
        gameMode: "locker-crack",
        persona: "detective",
        emblem: "vault",
        imageUrl: "/assets/posters/reasoning-locker-crack.svg",
        gradient: "from-amber-600/30 via-[#1b1610] to-[#141417]",
        xpReward: 85,
        heartFree: true,
        isPro: false,
        questionCount: 4,
        data: {
          mode: "locker-crack",
          items: [
            {
              id: "lc-1",
              examTag: "SSC CGL PYQ • Coding",
              exampleIn: "CAT",
              exampleOut: "DBU",
              targetWord: "EXAM",
              answerCode: "FYBN",
              patternRule: "+1 Forward Shift on every letter",
              explanation: "C(+1)=D, A(+1)=B, T(+1)=U. Applying +1 to EXAM gives E→F, X→Y, A→B, M→N = FYBN.",
            },
            {
              id: "lc-2",
              examTag: "RRB NTPC PYQ • Coding",
              exampleIn: "DOG",
              exampleOut: "FQI",
              targetWord: "RAIL",
              answerCode: "TCKN",
              patternRule: "+2 Forward Shift on every letter",
              explanation: "D(+2)=F, O(+2)=Q, G(+2)=I. Applying +2 to RAIL gives R→T, A→C, I→K, L→N = TCKN.",
            },
            {
              id: "lc-3",
              examTag: "SSC CHSL PYQ • Coding",
              exampleIn: "MIND",
              exampleOut: "LHMC",
              targetWord: "RANK",
              answerCode: "QZMJ",
              patternRule: "−1 Backward Shift on every letter",
              explanation: "Each letter steps back by 1 (M→L, I→H, N→M, D→C). So RANK becomes R→Q, A→Z, N→M, K→J = QZMJ.",
            },
            {
              id: "lc-4",
              examTag: "State PCS PYQ • Opposite Pairs",
              exampleIn: "AZBY",
              exampleOut: "ZAYB",
              targetWord: "CODE",
              answerCode: "XLWV",
              patternRule: "Reverse Alphabet Opposite Pairs (Sum = 27)",
              explanation: "Opposite letter pairs sum to 27: C(3)↔X(24), O(15)↔L(12), D(4)↔W(23), E(5)↔V(22) → XLWV.",
            },
          ],
        },
      },
      {
        id: "reasoning-ias-roleplay",
        subjectId: "reasoning",
        title: "IAS Critical Reasoning",
        subtitle: "Statement, Course of Action & Assumptions",
        modeBadge: "DM ROLEPLAY",
        gameMode: "admin-roleplay",
        persona: "administrator",
        emblem: "briefcase",
        imageUrl: "/assets/posters/reasoning-ias-roleplay.svg",
        gradient: "from-orange-500/25 via-[#181414] to-[#141417]",
        xpReward: 85,
        heartFree: false,
        isPro: false,
        questionCount: 4,
        data: {
          mode: "admin-roleplay",
          items: [
            {
              id: "ar-1",
              examTag: "SSC / PCS • Course of Action",
              caseTitle: "District Hospital Power Outage",
              statement: "Frequent 3-hour voltage fluctuations have disrupted ICU monitors at the District Government Hospital over the past week.",
              questionType: "Course of Action",
              options: [
                { id: "a", label: "Shut down the District Hospital permanently and shift all patients to private clinics.", tag: "Extreme Action" },
                { id: "b", label: "Deploy backup diesel generators immediately and order an urgent electrical audit of the hospital feeder line.", tag: "Balanced Protocol" },
                { id: "c", label: "Fine the hospital doctors for failing to fix the state electricity grid.", tag: "Misplaced Blame" },
              ],
              correctOptionId: "b",
              mascotReaction: "Shabash Officer! Immediate relief + root-cause audit is textbook administrative action.",
              examLogic: "A valid Course of Action must be practical, proportional, and solve the root problem without creating a bigger crisis.",
            },
            {
              id: "ar-2",
              examTag: "RRB NTPC • Implicit Assumption",
              caseTitle: "Railway Platform Safety Notice",
              statement: "Notice inside Howrah Metro station: 'Do not lean against the sliding doors; they open automatically.'",
              questionType: "Implicit Assumption",
              options: [
                { id: "a", label: "Commuters read safety notices and may otherwise lean on doors without realizing the risk.", tag: "Implicit Link" },
                { id: "b", label: "Metro doors are broken and cannot be repaired.", tag: "Out of Scope" },
                { id: "c", label: "Standing inside the metro is illegal.", tag: "Unsupported" },
              ],
              correctOptionId: "a",
              mascotReaction: "Spot on! Public notices always assume citizens will read and heed the warning.",
              examLogic: "In Statement–Assumption PYQs, an official warning always carries the implicit assumption that the target audience will pay attention to it.",
            },
            {
              id: "ar-3",
              examTag: "State PCS • Course of Action",
              caseTitle: "Monsoon Urban Waterlogging",
              statement: "Heavy pre-monsoon rains flooded 14 low-lying intersections in the municipal area due to plastic-choked storm drains.",
              questionType: "Course of Action",
              options: [
                { id: "a", label: "Ban all citizens from leaving their homes during the entire monsoon season.", tag: "Impractical" },
                { id: "b", label: "Launch emergency drain desilting, install mesh traps, and enforce single-use plastic penalties.", tag: "Structured Fix" },
                { id: "c", label: "Wait for winter so the water evaporates naturally.", tag: "Negligence" },
              ],
              correctOptionId: "b",
              mascotReaction: "Clean file, decisive order! Desilting + preventive enforcement handles both symptom and cause.",
              examLogic: "Eliminate passive inaction and impractical blanket bans; pick enforceable civic measures tied directly to the stated cause.",
            },
            {
              id: "ar-4",
              examTag: "SSC CGL • Strong Argument",
              caseTitle: "Digital Land Records Policy",
              statement: "Should all rural land-ownership records in the state be digitized and linked to online public portals?",
              questionType: "Strong Argument",
              options: [
                { id: "a", label: "Yes — transparent digital records curb forged deeds, speed up crop loans, and reduce revenue-office delays.", tag: "Evidence-Backed" },
                { id: "b", label: "No — paper files smell nostalgic and look good in cupboards.", tag: "Weak / Trivial" },
                { id: "c", label: "Yes — because every other country on Earth has zero land disputes.", tag: "Over-Generalization" },
              ],
              correctOptionId: "a",
              mascotReaction: "Direct hit! Concrete governance benefits always beat vague generalizations.",
              examLogic: "A Strong Argument directly links the policy to measurable outcomes and avoids sweeping 'everybody/never' exaggerations.",
            },
          ],
        },
      },
      {
        id: "reasoning-syllogism-pro",
        subjectId: "reasoning",
        title: "Syllogism & Venn Traps",
        subtitle: "Either-Or & Possibility Master Drill",
        modeBadge: "PRO",
        gameMode: "locker-crack",
        persona: "detective",
        emblem: "crown",
        imageUrl: "/assets/posters/reasoning-syllogism-pro.svg",
        gradient: "from-yellow-500/20 via-[#181510] to-[#141417]",
        xpReward: 90,
        heartFree: false,
        isPro: true,
        comingSoon: true,
        questionCount: 6,
      },
    ],
  },
  {
    id: "english",
    name: "English",
    tagline: "Visual Idioms & High-Frequency SSC Vocab Hooks",
    topics: [
      {
        id: "english-visual-idioms",
        subjectId: "english",
        title: "Visual Idioms & Vocab",
        subtitle: "Literal Cartoons + Synonym/Antonym Hooks",
        modeBadge: "VISUAL IDIOMS",
        gameMode: "visual-idiom",
        persona: "professor",
        emblem: "sparkle",
        imageUrl: "/assets/posters/english-visual-idioms.svg",
        gradient: "from-orange-500/30 via-[#1d1410] to-[#141417]",
        xpReward: 80,
        heartFree: true,
        isPro: false,
        questionCount: 5,
        data: {
          mode: "visual-idiom",
          items: [
            {
              id: "vi-1",
              subMode: "idiom",
              examTag: "SSC CGL PYQ • Idiom",
              slug: "hit-the-nail-on-the-head",
              imagePath: "/assets/idioms/hit-the-nail-on-the-head.png",
              idiomOrWord: "Hit the nail on the head",
              literalSceneHint: "A shiny gold hammer striking right on top of a nail's head",
              prompt: "Decode this literal scene — what does the idiom actually mean?",
              options: [
                "Describe or identify something with exact accuracy",
                "Cause an accidental injury while working",
                "Delay an important task until the last minute",
                "Argue loudly over a trivial mistake",
              ],
              correctAnswer: "Describe or identify something with exact accuracy",
              memoryHook: "Hitting dead-centre on a nail = being 100% accurate on the very first try.",
            },
            {
              id: "vi-2",
              subMode: "idiom",
              examTag: "SSC CHSL PYQ • Idiom",
              slug: "burn-the-midnight-oil",
              imagePath: "/assets/idioms/burn-the-midnight-oil.png",
              idiomOrWord: "Burn the midnight oil",
              literalSceneHint: "An aspirant studying beside a glowing oil lamp at 12:00 AM",
              prompt: "What does 'Burn the midnight oil' mean in SSC exams?",
              options: [
                "Work or study late into the night",
                "Waste fuel and money carelessly",
                "Start a fierce conflict unexpectedly",
                "Wake up early before sunrise",
              ],
              correctAnswer: "Work or study late into the night",
              memoryHook: "Before electricity, late-night scholars literally burned lamp oil past midnight.",
            },
            {
              id: "vi-3",
              subMode: "idiom",
              examTag: "SSC MTS PYQ • Idiom",
              slug: "bite-the-bullet",
              imagePath: "/assets/idioms/bite-the-bullet.png",
              idiomOrWord: "Bite the bullet",
              literalSceneHint: "A brave character clenching a brass bullet between their teeth",
              prompt: "Pick the exact figurative meaning of 'Bite the bullet':",
              options: [
                "Face a painful or difficult situation with courage",
                "Speak harshly without thinking",
                "Escape quietly from responsibility",
                "Celebrate a victory too early",
              ],
              correctAnswer: "Face a painful or difficult situation with courage",
              memoryHook: "Battlefield soldiers bit on a lead bullet to endure tough procedures bravely.",
            },
            {
              id: "vi-4",
              subMode: "vocab",
              examTag: "SSC CGL PYQ • Synonym",
              slug: "ephemeral",
              idiomOrWord: "EPHEMERAL",
              prompt: "Tap the closest SYNONYM for EPHEMERAL:",
              options: ["Short-lived", "Permanent", "Abundant", "Fierce"],
              correctAnswer: "Short-lived",
              memoryHook: "Ephemeral = 'E-phir-kal' gone! Lasts only a very brief time (Antonym: Eternal).",
            },
            {
              id: "vi-5",
              subMode: "vocab",
              examTag: "SSC CPO PYQ • Antonym",
              slug: "meticulous",
              idiomOrWord: "METICULOUS",
              prompt: "Tap the exact ANTONYM (Opposite) of METICULOUS:",
              options: ["Careless", "Thorough", "Precise", "Diligent"],
              correctAnswer: "Careless",
              memoryHook: "Meticulous = 'Mitti-ka-ek-ek-kan' checking with extreme care → Opposite: Careless.",
            },
          ],
        },
      },
      {
        id: "english-one-word-pro",
        subjectId: "english",
        title: "One-Word Substitutions",
        subtitle: "BlackBook Top 200 SSC Rapid Drill",
        modeBadge: "PRO",
        gameMode: "visual-idiom",
        persona: "professor",
        emblem: "book",
        imageUrl: "/assets/posters/english-one-word-pro.svg",
        gradient: "from-yellow-600/20 via-[#191610] to-[#141417]",
        xpReward: 90,
        heartFree: false,
        isPro: true,
        comingSoon: true,
        questionCount: 6,
      },
    ],
  },
];

export function findTopicById(topicId: string): {
  subject: ExamSubject;
  topic: ExamTopic;
} | null {
  for (const subject of EXAM_CATALOG) {
    const topic = subject.topics.find((t) => t.id === topicId);
    if (topic) return { subject, topic };
  }
  return null;
}
