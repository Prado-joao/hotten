// https://nuxt.com/docs/api/configuration/nuxt-config
import { BRAND_FONT } from "./app/utils/brand-font";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "./app/utils/theme";
import { SPOTIFY_ENABLED } from "./shared/utils/features";

export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "nuxt-auth-utils", "@nuxt/fonts", "@nuxt/icon", "@nuxt/eslint"],
  // Componentes em pastas por assunto (app/, ui/, card/...). A pasta só
  // organiza: o nome do componente é o nome do arquivo (ui/UiButton.vue →
  // <UiButton>), sem prefixo derivado da pasta.
  components: [{ path: "~/components", pathPrefix: false }],
  css: ["~~/assets/css/hotten-theme.css"],
  app: {
    head: {
      title: "Hotten — monte o card da sua trilha sonora",
      meta: [
        {
          name: "description",
          content:
            "Escolha seus artistas, músicas ou álbuns favoritos, coloque na ordem e gere uma imagem pronta para compartilhar.",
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
  // Sem o Spotify não há login: "none" evita buscar a sessão em toda página.
  auth: { loadStrategy: SPOTIFY_ENABLED ? "server-first" : "none" },
  // As páginas que dependem do Spotify levam ao Monte seu card.
  // "/" e "/montar" são iguais para todos e saem prontas do build; com o
  // Spotify ligado, "/" depende do login e volta a ser gerada a cada visita.
  routeRules: {
    "/montar": { prerender: true },
    ...(SPOTIFY_ENABLED
      ? {}
      : {
          "/": { prerender: true },
          "/demo": { redirect: "/montar" },
          "/demo/**": { redirect: "/montar" },
          "/compartilhar": { redirect: "/montar" },
        }),
  },
  // Cloudflare Workers. O Nitro junta o wrangler.json da raiz com o que ele
  // gera (main e assets) em .output/server/wrangler.json.
  nitro: {
    preset: "cloudflare_module",
    cloudflare: { deployConfig: true, nodeCompat: true },
    // autoSubfolderIndex: false gera montar.html em vez de montar/index.html, que
    // o Cloudflare serviria em /montar/, com um redirecionamento a mais.
    prerender: { crawlLinks: false, autoSubfolderIndex: false },
  },
  // Mantenha igual ao compatibility_date do wrangler.json.
  compatibilityDate: "2025-07-17",
  devtools: { enabled: true },
  devServer: {
    host: "127.0.0.1",
    port: 3004,
  },
});
