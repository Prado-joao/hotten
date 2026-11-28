// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "nuxt-auth-utils", "@nuxt/fonts"],
  fonts: {
    // Fonte do wordmark animado (GlowingWordmark). `global` garante o @font-face
    // mesmo sem a família aparecer no CSS, já que o texto é desenhado num canvas.
    families: [
      { name: "Space Grotesk", weights: [700], global: true, preload: true },
    ],
  },
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  devServer: {
    host: "127.0.0.1",
    port: 3004,
  },
});
