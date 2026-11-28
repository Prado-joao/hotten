// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@nuxtjs/tailwindcss", "nuxt-auth-utils"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  devServer: {
    host: "127.0.0.1",
    port: 3004,
  },
});
