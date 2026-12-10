import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Qishki yuklanish ekranini yumshoq o'chirish (rAF fonda to'xtaydi, shuning uchun taymer)
const boot = document.getElementById("boot");
if (boot) {
  boot.style.pointerEvents = "none";
  setTimeout(() => {
    boot.classList.add("is-done");
    setTimeout(() => boot.remove(), 400);
  }, 120);
}
