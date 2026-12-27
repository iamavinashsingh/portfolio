import { useEffect, useState } from "react";

/**
 * Minimal offline status pill — renders nothing while online.
 */
const OfflineNotice = () => {
  const [offline, setOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false
  );

  useEffect(() => {
    const onOffline = () => setOffline(true);
    const onOnline = () => setOffline(false);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[9200] px-3.5 py-2 rounded-full bg-black/95 border border-white/35 text-white font-mono text-[10px] uppercase tracking-widest pointer-events-none"
    >
      Offline · Cached View
    </div>
  );
};

export default OfflineNotice;
