import { Outlet } from "react-router-dom";
import Navbar from "../common/Navbar/Navbar";
import NavbarScreen from "../common/Navbar/NavbarScreen";
import Footer from "../common/Footer";
import CustomCursor from "../ui/CustomCursor";
import ScrollProgress from "../ui/ScrollProgress";
import useLenis from "../../hooks/useLenis";

const Layout = () => {
  useLenis();

  return (
    <div className="relative w-full min-h-screen flex flex-col font-sans antialiased">
      <CustomCursor />
      <ScrollProgress />
      <Navbar />
      <NavbarScreen />

      <main className="flex-grow flex flex-col relative w-full z-10">
        <Outlet />
      </main>
      <Footer />

      {/* Subtle 2.5% Film-Grain Cinema Print Overlay */}
      <div className="film-grain" aria-hidden="true" />

      {/* Subtle Architectural Grid Overlay */}
      <div className="grid-overlay px-6 md:px-10" aria-hidden="true">
        <div className="grid-line" />
        <div className="grid-line hidden md:block" />
        <div className="grid-line" />
      </div>
    </div>
  );
};

export default Layout;
