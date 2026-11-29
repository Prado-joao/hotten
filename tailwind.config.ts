import type { Config, PluginAPI } from "tailwindcss/types/config";
import { BRAND_FONT, BRAND_FONT_STACK } from "./app/utils/brand-font";

export default {
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--hotten-font-body)", "sans-serif"],
        heading: ["var(--hotten-font-heading)", "sans-serif"],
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
