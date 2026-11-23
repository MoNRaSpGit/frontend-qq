export type QqUserRole = "administrador" | "usuario";

export type QqUser = {
  id: number;
  email: string;
  fullName: string | null;
  role: QqUserRole;
};

export type QqProductStatus = "published" | "draft";

export type QqCarouselImage = {
  id: number;
  createdAt: string;
  // Hash corto del binario -- va en la URL (?v=) para saltear la cache de un
  // anio del navegador cuando se reemplaza el contenido de la imagen.
  version: string;
  // Version PC (16/11/2026): null = no tiene, la PC muestra la de celular.
  desktopVersion: string | null;
  // Link directo de Cloudinary (17/11/2026). Si existe, se usa tal cual.
  imageUrl: string | null;
  desktopImageUrl: string | null;
};

// Cuenta corriente (15/09/2026): SOLO el admin ve esto (email/telefono
// de clientes reales, no es publico como productos/carrusel).
export type QqClient = {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  dueDate: string;
  createdAt: string;
};

// Codigo de descuento (28/09/2026, pedido explicito): un solo codigo
// activo a la vez, configurable por el admin desde su propia pestaña. Si
// "enabled" es false, el carrito no muestra el input de codigo.
export type QqDiscountConfig = {
  code: string;
  percentage: number;
  enabled: boolean;
  // 23/11/2026: hasta 4 codigos extra (uno por vendedor) para saber de quien fue la venta.
  extraCodes: { code: string; percentage: number }[];
};

// Dos precios independientes (16/09/2026): "hay tarjetas que llevan los
// dos, otras que no". Al menos uno de los dos siempre esta cargado (se
// valida en el backend), pero nunca los dos a la vez son obligatorios.
export type QqProduct = {
  id: number;
  name: string;
  description: string | null;
  accountPrice: number | null;
  profilePrice: number | null;
  currency: string;
  // Por mes o precio unico (14/11/2026).
  billingType?: "monthly" | "one_time";
  imageUrl: string | null;
  hasImage: boolean;
  category: string | null;
  status: QqProductStatus;
  // Orden manual en el catalogo (16/09/2026) -- "si la cambio al puesto
  // 1, la 1 pasa al puesto de la que cambie". El publico ve las
  // tarjetas ordenadas por esto.
  position: number;
  // Fotos extra (otros angulos) que se pasan en el detalle (17/11/2026).
  gallery?: Array<{ id: number; url: string }>;
  createdAt: string;
};
