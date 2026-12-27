export const CINEMA_META = {
  eyebrow: "KANPUR — NOIDA // 2022–2026",
  titleTop: "FROM STEEL",
  titleBottom: "TO SILICON",
  subtitle: "A SCROLL FILM ABOUT AVINASH SINGH",
};

export const CINEMA_CHAPTERS = [
  { id: "act-00", index: "00", label: "OPEN", progress: 0.01 },
  { id: "act-01", index: "01", label: "ORIGINS", progress: 0.13 },
  { id: "act-02", index: "02", label: "HBTU", progress: 0.25 },
  { id: "act-03", index: "03", label: "3 GB", progress: 0.41 },
  { id: "act-04", index: "04", label: "SPARK", progress: 0.54 },
  { id: "act-05", index: "05", label: "GATES", progress: 0.67 },
  { id: "act-06", index: "06", label: "PLANT", progress: 0.79 },
  { id: "act-07", index: "07", label: "NOW", progress: 0.96 },
];

export const CINEMA_SCENES = {
  origins: {
    plate: "/images/comic/plate-01-opening.jpg",
    plateAlt: "Monochrome woodcut illustration of Avinash facing storm clouds with a cricket bat and gaming controller",
    inset: "/images/comic/inset-bat-gamepad.jpg",
    insetAlt: "Close-up woodcut of cricket bat blade and controller",
    stamp: "KANPUR · 2022",
    line1: "CRICKET. GAMES. CINEMA.",
    line2: "One JEE rank bent the script.",
  },
  hbtu: {
    plate: "/images/comic/plate-03-steps.jpg",
    plateAlt: "Monumental concrete bridge spans and black archway at HBTU Kanpur",
    profile: "/images/comic/plate-02-profile.jpg",
    profileAlt: "Monochrome woodcut side profile of Avinash Singh",
    stamp: "HBTU CIVIL · CGPA 7.8",
    line1: "TWO QUIET YEARS.",
    line2: "Wrong branch. Same ambition.",
  },
  grind: {
    plate: "/images/comic/plate-04-core2duo.jpg",
    plateAlt: "Nocturnal dorm room leaning over an overheating Intel Core 2 Duo laptop",
    inset: "/images/comic/inset-hands-keys.jpg",
    insetAlt: "Hands gripping vintage laptop keyboard beside smoking side vent",
    stamp: "3RD YEAR · MERN & DSA",
    line1: "THREE GIGS OF RAM.",
    line2: "Zero excuses.",
    terminalLines: [
      "SYS: INTEL CORE 2 DUO",
      "RAM: 99% // 3.0 GB",
      "STATUS: BUILD FAILED",
      "RANK: #1 // UNSTOP",
    ],
  },
  spark: {
    plate: "/images/comic/plate-05-hand-orb.jpg",
    plateAlt: "Chiaroscuro woodcut hand pinching a white glowing spark orb above a sleek laptop",
    stamp: "BLINK TECH · JUN–NOV 2025",
    line1: "FINAL YEAR.",
    line2: "Paid to build.",
    unlockedTitle: "UPGRADE UNLOCKED",
    unlockedCopy:
      "Paid AI internship completed. Retired the 3 GB relic, bought a real workstation, and dove deep into GenAI, LangChain & RAG.",
  },
  gates: {
    plate: "/images/comic/plate-06-doors.jpg",
    plateAlt: "Dark brutalist stone colonnade ending at towering sealed steel doors",
    eyes: "/images/comic/plate-07-eyes-strip.jpg",
    eyesAlt: "Wide monochrome woodcut close-up of locked-in determined eyes",
    stamp: "MAY 2026 · GRADUATED",
    line1: "DOORS READ: CS ONLY.",
    eyeLine: "STILL. NOT. STOPPING.",
  },
  plant: {
    plate: "/images/comic/plate-08-gruner.jpg",
    plateAlt: "Avinash in safety helmet inside Gruner Renewable Energies control room",
    inset: "/images/comic/inset-monitors.jpg",
    insetAlt: "Dual monitors running automated plant billing pipelines",
    stamp: "GRUNER · JUN 1, 2026 · 7 MOS",
    line1: "CIVIL ON PAPER.",
    line2: "Automation on the floor.",
    metrics: [
      { value: "100%", label: "BILLING ACCURACY" },
      { value: "-20%", label: "ESTIMATION TIME" },
      { value: "-25%", label: "MANUAL ERRORS" },
    ],
  },
  finale: {
    plate: "/images/comic/plate-09-vortex.jpg",
    plateAlt: "Swirling woodcut storm vortex above fracturing stone columns",
    profile: "/images/comic/plate-02-profile.jpg",
    profileAlt: "Monochrome woodcut portrait of Avinash Singh",
    stamp: "DEC 2026 · RESET",
    line1: "TEN DAYS OFF.",
    line2: "Noise cleared.",
    headlineTop: "OPEN FOR WORK",
    headlineSub: "SDE · FULL STACK · GEN AI",
    subcopy:
      "Mechanical discipline from the plant floor. Production speed across MERN, Next.js, LangChain & Gemini.",
  },
};
