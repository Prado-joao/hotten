// https://nuxt.com/docs/api/configuration/nuxt-config
import { BRAND_FONT } from "./app/utils/brand-font";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "./app/utils/theme";

export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "nuxt-auth-utils", "@nuxt/fonts", "@nuxt/icon", "@nuxt/eslint"],
  // Componentes em pastas por assunto (app/, ui/, card/...). A pasta só
  // organiza: o nome do componente é o nome do arquivo (ui/UiButton.vue →
  // <UiButton>), sem prefixo derivado da pasta.
  components: [{ path: "~/components", pathPrefix: false }],
  css: ["~~/assets/css/hotten-theme.css"],
  app: {
    head: {
      title: "Hotten — sua retrospectiva musical",
      meta: [
        {
          name: "description",
          content: "Os 10 sons mais quentes do seu mês.",
        },
        { name: "theme-color", content: THEME_COLORS.dark },
      ],
      link: [
        { rel: "icon", href: "/favicon.ico" },
        { rel: "icon", type: "image/png", sizes: "16x16", href: "/brand/favicon-16.png" },
        { rel: "icon", type: "image/png", sizes: "32x32", href: "/brand/favicon-32.png" },
        { rel: "icon", type: "image/png", sizes: "64x64", href: "/brand/favicon-64.png" },
        {
          rel: "icon",
          type: "image/png",
          sizes: "1024x1024",
          href: "/brand/hotten-icon-1024.png",
        },
        {
          rel: "apple-touch-icon",
          sizes: "180x180",
          href: "/brand/apple-touch-icon.png",
        },
        { rel: "manifest", href: "/site.webmanifest" },
      ],
      // Aplica o tema salvo (claro/escuro) antes da primeira pintura.
      script: [{ innerHTML: THEME_INIT_SCRIPT, tagPosition: "head" }],
    },
  },
  fonts: {
    families: [
      {
        name: BRAND_FONT.family,
        weights: [BRAND_FONT.weight],
        global: true,
        preload: true,
      },
      { name: "Space Grotesk", weights: [700], global: true },
      { name: "Inter", weights: [400, 500, 600, 700], global: true },
    ],
  },
  icon: {
    serverBundle: {
      collections: ["lucide"],
    },
  },
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  devServer: {
    host: "127.0.0.1",
    port: 3004,
  },
});
