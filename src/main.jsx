import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import WeatherUIDesign from "./WeatherUIDesign.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <WeatherUIDesign></WeatherUIDesign>
  </StrictMode>
);
