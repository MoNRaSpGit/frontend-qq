import { getBillingType } from "./qq.pricing";
import type { QqProduct } from "./qq.types";

// Inicio por estantes (04/12/2026, pedido del cliente): cuadros de categorias
// + un estante por categoria. Las categorias y su orden siguen saliendo de la
// base (las edita el admin); aca solo va el icono de cada una.
const CATEGORY_ICONS: Record<string, string> = {
  tv: "📺",
  cine: "🎬",
  anime: "🍥",
  musica: "🎵",
  videojuegos: "🎮",
  recargas: "💎",
  herramientas: "🤖",
  "pagina-web": "💻"
};

export function getCategoryIcon(key: string): string {
  return CATEGORY_ICONS[key] ?? "✨";
}

// La categoria "Para tu negocio" no es un estante: es el recuadro ancho del final.
export const BUSINESS_CATEGORY_KEY = "pagina-web";

// Cuantos van en "Más vendidos": los primeros del orden que arma el admin.
export const BEST_SELLERS_COUNT = 4;

// Etiquetas en el nombre: lo que va entre parentesis AL FINAL del nombre sale
// como etiqueta chiquita en la tarjeta. "Disney+ Premium (Perfil)" =>
// titulo "Disney+ Premium" + etiqueta "Perfil". Asi el admin las maneja solo
// desde el nombre, sin pantallas nuevas.
export function splitProductName(name: string): { title: string; tags: string[] } {
  const tags: string[] = [];
  let rest = name.trim();
  for (;;) {
    const match = /\s*\(([^()]{1,24})\)\s*$/.exec(rest);
    if (!match || match.index === 0) break;
    tags.unshift(match[1].trim());
    rest = rest.slice(0, match.index).trim();
  }
  return { title: rest, tags };
}

// Precio de la tarjeta: el mas bajo cargado ("Desde" si hay dos distintos).
// Sin precio se muestra $0, igual que siempre (decision del usuario).
export function getCardPrice(product: QqProduct): { from: boolean; amount: number; money: string; suffix: string } {
  const loaded = [product.profilePrice, product.accountPrice].filter((value): value is number => value !== null);
  // Un precio en 0 al lado de otro cargado no cuenta (CapCut: cuenta 190, perfil 0).
  const prices = loaded.some((value) => value > 0) ? loaded.filter((value) => value > 0) : loaded;
  const amount = prices.length > 0 ? Math.min(...prices) : 0;
  const from = prices.length === 2 && prices[0] !== prices[1];
  return {
    from,
    amount,
    money: product.currency === "USD" ? "U$S" : "$",
    suffix: getBillingType(product) === "monthly" && prices.length > 0 ? "/mes" : ""
  };
}
