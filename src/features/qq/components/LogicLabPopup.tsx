import { useEffect, useState } from "react";
import "../../../styles/qq/logiclab-popup.css";

// Aviso de Logic Lab (27/11/2026, pedido explicito: el cruce inverso del
// pop-up de streaming). Entra por la derecha a los 8 s, se cierra solo a los
// 10 s o con la cruz. Sale cada vez que se abre o se recarga la pagina. El
// link lleva ?ref=qq.
// DESACTIVADO por ahora (27/11/2026, pedido explicito). Para prenderlo: true.
const POPUP_ACTIVE: boolean = false;
const DELAY_MS = 8000;
const VISIBLE_MS = 10000;

// Una vez por apertura: sin esto volveria a salir al cerrar cada ventana.
let shownThisLoad = false;

// blocked: hay una ventana abierta; no se muestra encima.
export function LogicLabPopup({ blocked, fromLogicLab }: { blocked: boolean; fromLogicLab: boolean }) {
  const [visible, setVisible] = useState(false);

  // Volver con la flecha "atras" restaura la pagina sin recargarla.
  const [round, setRound] = useState(0);
  useEffect(() => {
    function handlePageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      shownThisLoad = false;
      setVisible(false);
      setRound((value) => value + 1);
    }
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);

  useEffect(() => {
    if (blocked) {
      setVisible(false);
      return;
    }
    if (shownThisLoad) return;
    const timeoutId = window.setTimeout(() => {
      shownThisLoad = true;
      setVisible(true);
    }, DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [blocked, round]);

  useEffect(() => {
    if (!visible) return;
    const timeoutId = window.setTimeout(() => setVisible(false), VISIBLE_MS);
    return () => window.clearTimeout(timeoutId);
  }, [visible]);

  if (!POPUP_ACTIVE || !visible) return null;

  return (
    <aside className="qq-ll-popup">
      <button type="button" className="qq-ll-popup-close" onClick={() => setVisible(false)} aria-label="Cerrar aviso">
        ✕
      </button>
      <a className="qq-ll-popup-link" href={fromLogicLab ? "https://logiclabuy.com/" : "https://logiclabuy.com/?ref=qq"} target="_blank" rel="noopener" onClick={() => setVisible(false)}>
        <img className="qq-ll-popup-logo" src={`${import.meta.env.BASE_URL}logoLogicLab.png`} alt="Logic Lab" width={60} height={60} />
        <span className="qq-ll-popup-text">
          <strong>¿Tenés un negocio?&nbsp;💼</strong>
          <span>Desarrollamos sistemas a medida.</span>
          <span className="qq-ll-popup-cta">Ver ›</span>
        </span>
      </a>
      <span className="qq-ll-popup-timer" aria-hidden="true" />
    </aside>
  );
}
