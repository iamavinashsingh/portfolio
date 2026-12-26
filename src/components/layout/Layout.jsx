import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar/Navbar";
import NavbarScreen from "../common/Navbar/NavbarScreen";
import CommandPalette from "../common/CommandPalette";
import Footer from "../common/Footer";
import CustomCursor from "../ui/CustomCursor";
import ScrollProgress from "../ui/ScrollProgress";
import BlueprintOverlay from "../ui/BlueprintOverlay";
import useLenis from "../../hooks/useLenis";
import useTabTitle from "../../hooks/useTabTitle";

const Layout = () => {
  useLenis();
  useTabTitle();

  return (
    <div className="relative w-full min-h-screen flex flex-col font-sans antialiased">
      <CustomCursor />
      <ScrollProgress />
      <BlueprintOverlay />
      <CommandPalette />
      <Navbar />
      <NavbarScreen />

      <main
        data-transition-stage
        className="flex-grow flex flex-col relative w-full z-10"
      >
        <Outlet />
      </main>
      <Footer />

      {/* Subtle 3% Film-Grain Cinema Print Overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Subtle Outer Edge Architectural Lines (Middle line intentionally removed; Timeline owns center spine) */}
      <div className="grid-overlay px-6 md:px-10" aria-hidden="true">
        <div className="grid-line" />
        <div className="grid-line" />
      </div>
    </div>
  );
};

export default Layout;
