import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getDiscountConfig, updateDiscountConfig } from "../qq.client";
import type { QqDiscountConfig } from "../qq.types";

type AdminDiscountPageProps = {
  token: string;
  onGuardado: (config: QqDiscountConfig) => void;
};

function toRows(config: QqDiscountConfig): CodeRow[] {
  const all = [{ code: config.code, percentage: config.percentage }, ...(config.extraCodes ?? [])];
  return Array.from({ length: MAX_CODES }, (_, i) => all[i] ?? { code: "", percentage: 10 });
}

// Codigo de descuento (28/09/2026, pedido explicito): el admin carga el
// codigo (ej "qqweb"), el porcentaje (entero 1-10) y si esta habilitado
// o no. Si esta deshabilitado, el carrito ni muestra el input para el
// cliente final -- ver CartDrawer.tsx.
// 23/11/2026: hasta 5 codigos (uno por vendedor). El WhatsApp lleva el codigo
// usado, asi el dueño sabe de quien fue la venta. Cada codigo con su porcentaje.
const MAX_CODES = 5;
type CodeRow = { code: string; percentage: number };

export function AdminDiscountPage({ token, onGuardado }: AdminDiscountPageProps) {
  const [rows, setRows] = useState<CodeRow[]>(() => Array.from({ length: MAX_CODES }, () => ({ code: "", percentage: 10 })));
  const [enabled, setEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getDiscountConfig()
      .then((config) => {
        if (cancelled) return;
        setRows(toRows(config));
        setEnabled(config.enabled);
        setLoadError(null);
      })
      .catch((error) => {
        if (cancelled) return;
        setLoadError(error instanceof Error ? error.message : "No se pudo cargar la configuración.");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleGuardar() {
    const filled = rows.map((row) => ({ code: row.code.trim(), percentage: row.percentage })).filter((row) => row.code);
    if (enabled && filled.length === 0) {
      toast.error("Ingresá al menos un código antes de habilitarlo.");
      return;
    }
    const lower = filled.map((row) => row.code.toLowerCase());
    if (new Set(lower).size !== lower.length) {
      toast.error("Hay códigos repetidos: cada vendedor tiene que tener uno distinto.");
      return;
    }

    setIsSaving(true);
    try {
      // El primero lleno es el principal; el resto, extra.
      const [main, ...extra] = filled.length ? filled : [{ code: "", percentage: 10 }];
      const saved = await updateDiscountConfig(token, { code: main.code, percentage: main.percentage, enabled, extraCodes: extra });
      setRows(toRows(saved));
      setEnabled(saved.enabled);
      onGuardado(saved);
      toast.success("Código de descuento actualizado.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No se pudo guardar.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="qq-admin-main">
      <div className="qq-admin-header">
        <h2>Código de descuento</h2>
      </div>

      {loadError ? <p className="qq-error qq-error--center">{loadError}</p> : null}
      {!loadError && isLoading ? <p className="qq-hint">Cargando...</p> : null}

      {!loadError && !isLoading ? (
        <div className="qq-discount-form">
          <p className="qq-hint">Un código por vendedor: cuando alguien compra con uno, el código sale en el mensaje de WhatsApp y así sabés de quién fue la venta. Dejá vacío el que no uses.</p>

          {rows.map((row, index) => (
            <div className="qq-discount-code-row" key={index}>
              <label className="qq-field">
                <span>Código {index + 1}</span>
                <input
                  type="text"
                  value={row.code}
                  onChange={(event) => setRows((current) => current.map((item, i) => (i === index ? { ...item, code: event.target.value } : item)))}
                  placeholder={index === 0 ? "Ej: RH" : "Vacío = sin usar"}
                  maxLength={40}
                  disabled={isSaving}
                />
              </label>
              <label className="qq-field qq-discount-percent">
                <span>% desc.</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  value={row.percentage}
                  onChange={(event) => setRows((current) => current.map((item, i) => (i === index ? { ...item, percentage: Number(event.target.value) } : item)))}
                  disabled={isSaving}
                />
              </label>
            </div>
          ))}

          <div className="qq-field">
            <span>¿Mostrar el código en el carrito?</span>
            <button
              type="button"
              className={enabled ? "qq-toggle-button qq-toggle-button--on" : "qq-toggle-button qq-toggle-button--off"}
              onClick={() => setEnabled((current) => !current)}
              disabled={isSaving}
            >
              {enabled ? "Activado" : "Desactivado"}
            </button>
          </div>

          <div className="qq-modal-actions">
            <button type="button" className="qq-button qq-button--primary" onClick={() => void handleGuardar()} disabled={isSaving}>
              {isSaving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
