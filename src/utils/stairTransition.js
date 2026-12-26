export const STAIR_INDICES = [0, 1, 2, 3, 4, 5, 6, 7];

export const STAIR_COLUMN_CLASS =
  "h-full w-[12.5%] bg-[#121212] border-r border-white/[0.06] last:border-r-0";

export const STAIR_COVER_TWEEN = {
  yPercent: 0,
  duration: 0.28,
  stagger: { amount: 0.14, from: "start" },
  ease: "power3.inOut",
};

export const STAIR_UNVEIL_TWEEN = {
  yPercent: 100,
  duration: 0.28,
  stagger: { amount: 0.14, from: "end" },
  ease: "power3.inOut",
};
