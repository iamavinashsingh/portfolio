import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../common/Navbar/Navbar";
import NavbarScreen from "../common/Navbar/NavbarScreen";
import CommandPalette from "../common/CommandPalette";
import Footer from "../common/Footer";
import CustomCursor from "../ui/CustomCursor";
import ScrollProgress from "../ui/ScrollProgress";
import BlueprintOverlay from "../ui/BlueprintOverlay";
import OfflineNotice from "../ui/OfflineNotice";
import useLenis from "../../hooks/useLenis";
import useTabTitle from "../../hooks/useTabTitle";

const Layout = () => {
  useLenis();
  useTabTitle();
  const { pathname } = useLocation();

  const isHome = pathname === "/";
  const isCompactFooter =
    pathname === "/about" || pathname === "/contact" || pathname === "/lab";

  return (
    <div className="relative w-full min-h-screen flex flex-col bg-black text-[#f5f5f5] font-sans antialiased">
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
      <Footer showIndex={isHome} compact={isCompactFooter} />

      <div className="film-grain" aria-hidden="true" />
      <OfflineNotice />
    </div>
  );
};

export default Layout;
