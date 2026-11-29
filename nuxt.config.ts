// https://nuxt.com/docs/api/configuration/nuxt-config
import { BRAND_FONT } from "./app/utils/brand-font";

export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "nuxt-auth-utils", "@nuxt/fonts"],
  fonts: {
    // Fonte da marca (app/utils/brand-font.ts). `global` garante o @font-face
    // mesmo para o wordmark, que é desenhado num canvas e não aparece no CSS.
    families: [
      {
        name: BRAND_FONT.family,
        weights: [BRAND_FONT.weight],
        global: true,
        preload: true,
      },
    ],
  },
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  devServer: {
    host: "127.0.0.1",
    port: 3004,
  },
});
