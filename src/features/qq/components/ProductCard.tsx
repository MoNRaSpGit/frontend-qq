import { getProductImageSrc } from "../qq.client";
import { getCardPrice, splitProductName } from "../qq.catalog";
import { getProductTheme } from "../qq.theme";
import type { QqProduct } from "../qq.types";

type ProductCardProps = {
  product: QqProduct;
  onClick?: (product: QqProduct) => void;
};

// Tarjeta (04/12/2026, rediseño pedido por el cliente): imagen cuadrada con
// borde dorado fino y, abajo, nombre prolijo + etiquetas + precio. Las
// etiquetas salen de lo que va entre parentesis al final del nombre (ver
// splitProductName); "Nuevo" va resaltada en dorado.
export function ProductCard({ product, onClick }: ProductCardProps) {
  const theme = getProductTheme(product);
  const imageSrc = getProductImageSrc(product);
  const { title, tags } = splitProductName(product.name);
  const price = getCardPrice(product);

  return (
    <button type="button" className="qq-card" onClick={() => onClick?.(product)}>
      <div className="qq-card-media" style={imageSrc ? undefined : { background: theme.gradient }}>
        {imageSrc ? (
          <img src={imageSrc} alt={title} loading="lazy" />
        ) : (
          <span className="qq-card-name-overlay" style={{ color: theme.textColor }}>
            {title}
          </span>
        )}
        {tags.some((tag) => tag.toLowerCase() === "nuevo") ? <span className="qq-card-new">Nuevo</span> : null}
      </div>
      <div className="qq-card-body">
        <span className="qq-card-title">{title}</span>
        <span className="qq-card-tags">
          {tags
            .filter((tag) => tag.toLowerCase() !== "nuevo")
            .map((tag) => (
              <span key={tag} className="qq-card-tag">
                {tag}
              </span>
            ))}
        </span>
        <span className="qq-card-price">
          {price.from ? <small>Desde </small> : null}
          {price.money} {price.amount.toLocaleString("es-UY")}
          {price.suffix ? <small>{price.suffix}</small> : null}
        </span>
      </div>
    </button>
  );
}
