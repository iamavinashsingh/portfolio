import { useState, useCallback, useEffect } from "react";
import { AppStateContext } from "./contexts";
import { soundEngine } from "../utils/sound";
import { setLenisPaused } from "../hooks/useLenis";

function isTypingElement(target) {
  if (!target) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export function AppStateProvider({ children }) {
  // Enabled by default across all links, buttons, and interactive sections
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isXrayPinned, setIsXrayPinned] = useState(false);
  const [isXrayHeld, setIsXrayHeld] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  const isXray = isXrayPinned || isXrayHeld;

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEngine.setEnabled(next);
      if (next) {
        setTimeout(() => soundEngine.playPing(760), 20);
      }
      return next;
    });
  }, []);

  const toggleXray = useCallback(() => {
    setIsXrayPinned((prev) => {
      const next = !prev;
      soundEngine.playClick();
      return next;
    });
  }, []);

  const openPalette = useCallback(() => {
    setIsPaletteOpen(true);
    soundEngine.playTick();
  }, []);

  const closePalette = useCallback(() => {
    setIsPaletteOpen(false);
  }, []);

  const togglePalette = useCallback(() => {
    setIsPaletteOpen((prev) => !prev);
    soundEngine.playTick();
  }, []);

  // Global delegated hover & click sound effects across every interactive element site-wide
  useEffect(() => {
    const INTERACTIVE_SELECTOR =
      "a, button, [role='button'], [role='tab'], [data-cursor-pointer], .timeline-row";
    let lastHovered = null;

    const onPointerOver = (e) => {
      const target = e.target.closest?.(INTERACTIVE_SELECTOR);
      if (!target) {
        lastHovered = null;
        return;
      }
      if (target === lastHovered) return;
      lastHovered = target;

      if (target.matches?.(".timeline-row")) {
        soundEngine.playTick(780);
      } else if (target.tagName === "A") {
        soundEngine.playTick(1280);
      } else {
        soundEngine.playTick(1080);
      }
    };

    const onPointerDown = (e) => {
      if (e.target.closest?.(INTERACTIVE_SELECTOR)) {
        soundEngine.playClick();
      }
    };

    window.addEventListener("pointerover", onPointerOver, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl+K for Command Palette, hold X for Blueprint X-Ray
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
        soundEngine.playTick();
        return;
      }

      if (e.key === "Escape" && isPaletteOpen) {
        setIsPaletteOpen(false);
        return;
      }

      if (
        e.code === "KeyX" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !e.shiftKey &&
        !isPaletteOpen &&
        !isTypingElement(e.target) &&
        !e.repeat
      ) {
        e.preventDefault();
        setIsXrayHeld(true);
      }
    };

    const onKeyUp = (e) => {
      if (e.code === "KeyX") {
        setIsXrayHeld(false);
      }
    };

    const onBlur = () => {
      setIsXrayHeld(false);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [isPaletteOpen]);

  useEffect(() => {
    if (isPaletteOpen) {
      setLenisPaused(true);
    } else {
      setLenisPaused(false);
    }
  }, [isPaletteOpen]);

  return (
    <AppStateContext.Provider
      value={{
        soundEnabled,
        toggleSound,
        isXray,
        isXrayPinned,
        toggleXray,
        isPaletteOpen,
        openPalette,
        closePalette,
        togglePalette,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}
