/**
 * Fonte da marca Hotten. Para trocar em todo o app, mude só aqui: ela é
 * carregada pelo @nuxt/fonts (nuxt.config.ts), vira a classe `font-brand` do
 * Tailwind (tailwind.config.ts) e é usada no wordmark em canvas.
 */
export const BRAND_FONT = {
  family: "Patua One",
  /** A Patua One só existe no peso 400; um peso maior viraria negrito sintético. */
  weight: 400,
  fallback: "serif",
} as const;

/** Valor de `font-family` da marca, com a fonte reserva. */
export const BRAND_FONT_STACK = `"${BRAND_FONT.family}", ${BRAND_FONT.fallback}`;
