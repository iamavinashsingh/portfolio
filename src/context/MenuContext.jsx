import { useState, useCallback, useEffect } from "react";
import { setLenisPaused } from "../hooks/useLenis";
import { MenuContext } from "./contexts";

export function MenuProvider({ children }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const openMenu = useCallback(() => {
    setIsMenuOpen(true);
  }, []);

  const toggleMenu = useCallback(() => {
    setIsMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);

  // Lock page scroll & smooth scroll while full-screen menu is open
  useEffect(() => {
    setLenisPaused(isMenuOpen);
    document.body.style.overflow = isMenuOpen ? "hidden" : "";

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isMenuOpen) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
      setLenisPaused(false);
    };
  }, [isMenuOpen]);

  return (
    <MenuContext.Provider
      value={{ isMenuOpen, openMenu, toggleMenu, closeMenu }}
    >
      {children}
    </MenuContext.Provider>
  );
}
