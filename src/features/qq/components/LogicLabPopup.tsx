import { useEffect, useState } from "react";
import "../../../styles/qq/logiclab-popup.css";

// Aviso de Logic Lab (27/11/2026, pedido explicito: el cruce inverso del
// pop-up de streaming). Entra por la derecha a los 8 s, se cierra solo a los
// 10 s o con la cruz, una vez por visita. El link lleva ?ref=qq.
const SEEN_KEY = "qq-logiclab-popup";
const DELAY_MS = 8000;
const VISIBLE_MS = 10000;

function alreadySeen() {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return false;
  }
}

// blocked: hay carrito o una ventana abierta; no se muestra encima.
export function LogicLabPopup({ blocked }: { blocked: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (blocked) {
      setVisible(false);
      return;
    }
    if (alreadySeen()) return;
    const timeoutId = window.setTimeout(() => {
      setVisible(true);
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Sin almacenamiento puede volver a salir en otra apertura.
      }
    }, DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, [blocked]);

  useEffect(() => {
    if (!visible) return;
    const timeoutId = window.setTimeout(() => setVisible(false), VISIBLE_MS);
    return () => window.clearTimeout(timeoutId);
  }, [visible]);

  if (!visible) return null;

  return (
    <aside className="qq-ll-popup">
      <button type="button" className="qq-ll-popup-close" onClick={() => setVisible(false)} aria-label="Cerrar aviso">
        ✕
      </button>
      <a className="qq-ll-popup-link" href="https://logiclabuy.com/?ref=qq" target="_blank" rel="noopener" onClick={() => setVisible(false)}>
        <strong>¿Tenés un negocio?&nbsp;💼</strong>
        <span>Desarrollamos sistemas a medida.</span>
        <span className="qq-ll-popup-cta">Ver ›</span>
      </a>
      <span className="qq-ll-popup-timer" aria-hidden="true" />
    </aside>
  );
}
