import React from "react";
import ReactDOM from "react-dom/client";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { QqHomePage } from "./features/qq/QqHomePage";
import { AppUpdateNotice } from "./shared/components/AppUpdateNotice";
import "./styles/global.css";
// Simulacion de "fuera de servicio" (07/12/2026). Para sacarla: borrar esta linea.
import "./fueraDeServicio";

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <QqHomePage />
    <AppUpdateNotice />
    <ToastContainer
      position="bottom-right"
      autoClose={3200}
      hideProgressBar
      newestOnTop
      closeButton
      pauseOnFocusLoss={false}
      pauseOnHover
      draggable={false}
      theme="dark"
    />
  </React.StrictMode>
);
