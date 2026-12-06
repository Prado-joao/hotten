import type { Config, PluginAPI } from "tailwindcss/types/config";
import { BRAND_FONT, BRAND_FONT_STACK } from "./app/utils/brand-font";

export default {
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--hotten-font-body)", "sans-serif"],
        heading: ["var(--hotten-font-heading)", "sans-serif"],
      },
      // Paleta da marca: os valores ficam em assets/css/hotten-theme.css.
      // Sem suporte a modificador de opacidade (ex.: `bg-surface/50`).
      colors: {
        base: "var(--hotten-bg)",
        surface: "var(--hotten-surface)",
        raised: "var(--hotten-border)",
        line: "var(--hotten-border)",
        fg: "var(--hotten-text-primary)",
        muted: "var(--hotten-text-secondary)",
        subtle: "var(--hotten-text-subtle)",
        brand: {
          violet: "var(--hotten-violet)",
          magenta: "var(--hotten-magenta)",
          orange: "var(--hotten-orange)",
        },
      },
    },
  },
  plugins: [
    // `font-brand`: família e peso da marca juntos, para não somar a um
    // `font-bold` e gerar negrito sintético.
    ({ addUtilities }: PluginAPI) => {
      addUtilities({
        ".font-brand": {
          fontFamily: BRAND_FONT_STACK,
          fontWeight: String(BRAND_FONT.weight),
        },
      });
    },
  ],
} satisfies Partial<Config>;
