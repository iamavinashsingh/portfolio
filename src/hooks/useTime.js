import { useState, useEffect } from "react";

export default function useTime(options = {}) {
  const { hour12 = true, showZone = false } = options;
  const [time, setTime] = useState(() => formatTime({ hour12, showZone }));

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatTime({ hour12, showZone }));
    }, 1000);
    return () => clearInterval(interval);
  }, [hour12, showZone]);

  return time;
}

function formatTime({ hour12, showZone }) {
  const now = new Date();
  const formatted = now.toLocaleTimeString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12,
  });
  return showZone ? `${formatted} IST` : formatted;
}
