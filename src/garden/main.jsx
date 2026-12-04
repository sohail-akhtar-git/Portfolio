import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/caveat";
import "./garden.css";
import Garden from "./Garden.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Garden />
  </StrictMode>
);
