import { useEffect, useRef, useState } from "react";
import { BEST_SELLERS_COUNT, BUSINESS_CATEGORY_KEY, getCategoryIcon } from "../qq.catalog";
import { getReferralCode } from "../qq.referral";
import { trackEvent } from "../qq.track";
import { buildWhatsAppHref, toWhatsAppNumber } from "../qq.whatsapp";
import type { QqGenre } from "../qq.genres";
import type { QqProduct } from "../qq.types";
import { ProductCard } from "./ProductCard";

// Inicio por estantes (04/12/2026, pedido del cliente): cuadros de categorias
// abajo del buscador, "Más vendidos", un estante por categoria, "Cómo
// comprar" y el recuadro "Para tu negocio". Categorias vacias no se muestran
// (aparecen solas cuando el admin les carga productos).

// Medios de pago para "Cómo comprar": los mismos que muestra el banner de QQ (04/12/2026).
const PAYMENT_METHODS: string[] = ["Prex", "Abitab", "Redpagos", "Mercado Pago", "Binance", "Visa", "Mastercard"];

// 04/12/2026: va a NUESTRO WhatsApp (Logic Lab) y el mensaje dice solo "Hola"
// (sin Ref a la vista). Que vino de QQ lo vemos en Movimientos (whatsapp_click "para tu negocio").
// 07/12/2026: mensaje de inicio algo mas armado (antes solo "Hola"); termina en "..." para que siga escribiendo.
const BUSINESS_WHATSAPP_MESSAGE = "Hola! Vi el catálogo de QQ y me gustaría saber más sobre tener algo así para mi negocio...";
const BUSINESS_WHATSAPP_HREF = `https://wa.me/${toWhatsAppNumber("092 945 696")}?text=${encodeURIComponent(BUSINESS_WHATSAPP_MESSAGE)}`;
const FLOATING_WHATSAPP_HREF = buildWhatsAppHref("Hola! Quiero consultar por una cuenta/perfil.");

function sectionId(key: string) {
  return `qq-sec-${key}`;
}

export function scrollToCategory(key: string) {
  document.getElementById(sectionId(key))?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type StorefrontProps = {
  products: QqProduct[];
  genres: QqGenre[];
  onOpenProduct: (product: QqProduct) => void;
  onSeeAll: (key: string) => void;
};

function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M16.02 3C9.4 3 4 8.36 4 15c0 2.28.64 4.42 1.75 6.24L4 29l7.98-1.7A11.9 11.9 0 0 0 16.02 27C22.64 27 28 21.64 28 15S22.64 3 16.02 3Zm6.54 16.9c-.28.79-1.62 1.5-2.24 1.58-.6.08-1.31.11-2.11-.13a19.4 19.4 0 0 1-1.94-.72c-3.42-1.48-5.65-4.91-5.82-5.14-.17-.23-1.39-1.85-1.39-3.52 0-1.67.87-2.49 1.18-2.83.31-.34.68-.42.91-.42.23 0 .45.002.65.011.21.01.49-.08.76.58.28.68.95 2.35 1.03 2.52.08.17.14.37.03.6-.11.23-.17.37-.34.57-.17.2-.36.45-.51.6-.17.17-.35.36-.15.71.2.34.88 1.45 1.89 2.35 1.3 1.16 2.4 1.52 2.74 1.69.34.17.54.14.74-.09.2-.23.85-.99 1.08-1.33.23-.34.46-.28.77-.17.31.11 1.97.93 2.31 1.1.34.17.57.26.65.4.08.14.08.8-.2 1.59Z" />
    </svg>
  );
}

export function Storefront({ products, genres, onOpenProduct, onSeeAll }: StorefrontProps) {
  const tilesRef = useRef<HTMLDivElement>(null);
  const [showStickyBar, setShowStickyBar] = useState(false);

  // Barra compacta fija arriba: aparece cuando los cuadros grandes salen de la pantalla.
  useEffect(() => {
    const node = tilesRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setShowStickyBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const byCategory = genres
    .map((genre) => ({ genre, items: products.filter((product) => (product.category ?? "").trim().toLowerCase() === genre.key) }))
    .filter((group) => group.items.length > 0);
  const shelves = byCategory.filter((group) => group.genre.key !== BUSINESS_CATEGORY_KEY);
  const hasBusiness = byCategory.some((group) => group.genre.key === BUSINESS_CATEGORY_KEY);
  const bestSellers = products.filter((product) => product.category !== BUSINESS_CATEGORY_KEY).slice(0, BEST_SELLERS_COUNT);
  const logicLabHref = getReferralCode() ? "https://logiclabuy.com/" : "https://logiclabuy.com/?ref=qq";

  function goTo(key: string) {
    scrollToCategory(key);
  }

  return (
    <>
      <div className="qq-tiles" ref={tilesRef} role="navigation" aria-label="Categorías">
        {byCategory.map(({ genre, items }) => (
          <button type="button" key={genre.key} className="qq-tile" onClick={() => goTo(genre.key)}>
            {genre.imageUrl ? (
              <img className="qq-tile-img" src={genre.imageUrl} alt="" loading="lazy" />
            ) : (
              <span className="qq-tile-icon" aria-hidden="true">
                {getCategoryIcon(genre.key)}
              </span>
            )}
            <span className="qq-tile-name">{genre.label}</span>
            <span className="qq-tile-count">{items.length}</span>
          </button>
        ))}
      </div>

      <div className={showStickyBar ? "qq-sticky-cats is-visible" : "qq-sticky-cats"} aria-hidden={!showStickyBar}>
        {byCategory.map(({ genre }) => (
          <button type="button" key={genre.key} className="qq-sticky-chip" tabIndex={showStickyBar ? 0 : -1} onClick={() => goTo(genre.key)}>
            {genre.imageUrl ? <img className="qq-sticky-img" src={genre.imageUrl} alt="" /> : <span aria-hidden="true">{getCategoryIcon(genre.key)}</span>} {genre.label}
          </button>
        ))}
      </div>

      {bestSellers.length > 0 ? (
        <section className="qq-shelf" id={sectionId("mas-vendidos")}>
          <div className="qq-shelf-head">
            <h2>⭐ Más vendidos</h2>
          </div>
          <div className="qq-shelf-row">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} onClick={onOpenProduct} />
            ))}
          </div>
        </section>
      ) : null}

      {shelves.map(({ genre, items }) => (
        <section className="qq-shelf" id={sectionId(genre.key)} key={genre.key}>
          <div className="qq-shelf-head">
            <h2>
              {getCategoryIcon(genre.key)} {genre.label}
            </h2>
            <button type="button" className="qq-shelf-all" onClick={() => onSeeAll(genre.key)}>
              Ver todo →
            </button>
          </div>
          <div className="qq-shelf-row">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} onClick={onOpenProduct} />
            ))}
          </div>
        </section>
      ))}

      <section className="qq-howto" aria-label="Cómo comprar">
        <h2>Cómo comprar en 3 pasos</h2>
        <ol className="qq-howto-steps">
          <li>
            <b>1</b>
            <strong>Elegís</strong>
            <span>Sumás lo que querés al carrito.</span>
          </li>
          <li>
            <b>2</b>
            <strong>Pagás</strong>
            <span>Nos escribís por WhatsApp y te pasamos cómo pagar.</span>
          </li>
          <li>
            <b>3</b>
            <strong>Recibís tus datos</strong>
            <span>Te mandamos el acceso por WhatsApp.</span>
          </li>
        </ol>
        {PAYMENT_METHODS.length > 0 ? (
          <div className="qq-howto-pay">
            {PAYMENT_METHODS.map((method) => (
              <span key={method}>{method}</span>
            ))}
          </div>
        ) : null}
      </section>

      {hasBusiness ? (
        <section className="qq-business" id={sectionId(BUSINESS_CATEGORY_KEY)}>
          <div className="qq-business-text">
            <span className="qq-business-icon" aria-hidden="true">
              💻
            </span>
            <div>
              <h2>¿Tenés un negocio?</h2>
              <p>Hacemos páginas web y sistemas de gestión de ventas.</p>
            </div>
          </div>
          <div className="qq-business-actions">
            <a
              href={BUSINESS_WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="qq-business-btn"
              onClick={() => trackEvent("whatsapp_click", { label: "para tu negocio" })}
            >
              <WhatsAppIcon size={18} /> Consultar por WhatsApp
            </a>
            <a href={logicLabHref} target="_blank" rel="noopener" className="qq-business-seal">
              <img src={`${import.meta.env.BASE_URL}logoLogicLabSello.png`} alt="" />
              Desarrollado por Logic Lab
            </a>
          </div>
        </section>
      ) : null}

      <a
        href={FLOATING_WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="qq-float-wa"
        aria-label="Escribinos por WhatsApp"
        onClick={() => trackEvent("whatsapp_click", { label: "botón flotante" })}
      >
        <WhatsAppIcon size={30} />
      </a>
    </>
  );
}
