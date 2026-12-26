import { useEffect } from "react";

const BASE_TITLE = "Avinash Singh — Full Stack Developer";
const AWAY_TITLES = [
  "Still here — Avinash Singh",
  "Open to Work • Avinash Singh",
];

/**
 * Gently updates document.title when the visitor switches away from the tab.
 */
export default function useTabTitle() {
  useEffect(() => {
    let idx = 0;

    const handleVisibility = () => {
      if (document.hidden) {
        document.title = AWAY_TITLES[idx % AWAY_TITLES.length];
        idx += 1;
      } else {
        document.title = BASE_TITLE;
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.title = BASE_TITLE;
    };
  }, []);
}
