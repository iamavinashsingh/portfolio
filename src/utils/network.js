export function isSlowConnection() {
  if (typeof navigator === "undefined") return false;
  const conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;
  if (!conn) return false;
  if (conn.saveData) return true;
  return /^(slow-2g|2g)$/i.test(conn.effectiveType || "");
}

export function isTouchPointer() {
  if (typeof window === "undefined") return false;
  return !window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}
