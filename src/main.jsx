import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/index.css";
import App from "./App.jsx";
import Preloader from "./components/common/Preloader";
import { TransitionProvider } from "./context/TransitionContext";
import { MenuProvider } from "./context/MenuContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <TransitionProvider>
        <MenuProvider>
          <Preloader />
          <App />
        </MenuProvider>
      </TransitionProvider>
    </BrowserRouter>
  </StrictMode>
);
