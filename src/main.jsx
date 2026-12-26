import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/index.css";
import App from "./App.jsx";
import Preloader from "./components/common/Preloader";
import { TransitionProvider } from "./context/TransitionContext";
import { MenuProvider } from "./context/MenuContext";
import { AppStateProvider } from "./context/AppStateContext";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <TransitionProvider>
          <MenuProvider>
            <Preloader />
            <App />
          </MenuProvider>
        </TransitionProvider>
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>
);
