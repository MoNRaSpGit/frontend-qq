// Derivados desde la web de Logic Lab (27/11/2026, pedido explicito: "si yo
// vendo algo desde mi pagina, que yo sepa que es mio"). El pop-up de
// logiclabuy.com entra con ?ref=ll; la marca queda 30 dias en el celular y
// sale al final de cada mensaje de WhatsApp. En Movimientos se resalta.
const STORAGE_KEY = "qq-referral";
const DURATION_MS = 30 * 24 * 60 * 60 * 1000;
const REF_CODE = "LL";

// En memoria por si el navegador no deja guardar (modo privado).
let current: boolean | null = null;

function detect(): boolean {
  let fromLink = false;
  try {
    const url = new URL(window.location.href);
    fromLink = url.searchParams.get("ref")?.toUpperCase() === REF_CODE;
    if (fromLink) {
      // Se saca de la barra: si el visitante comparte el link, no arrastra la marca.
      url.searchParams.delete("ref");
      window.history.replaceState(window.history.state, "", url.toString());
    }
  } catch {
    // Sin URL no hay marca.
  }
  try {
    if (fromLink) {
      window.localStorage.setItem(STORAGE_KEY, String(Date.now() + DURATION_MS));
      return true;
    }
    return Number(window.localStorage.getItem(STORAGE_KEY) ?? 0) > Date.now();
  } catch {
    return fromLink;
  }
}

export function getReferralCode(): string | null {
  if (current === null) current = detect();
  return current ? REF_CODE : null;
}
