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
  // Opt-in by default so browsers never throw suspended AudioContext warnings
  const [soundEnabled, setSoundEnabled] = useState(false);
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
