/**
 * Chaves de funcionalidades. Uma só constante liga e desliga cada uma no app,
 * no servidor e no nuxt.config.ts.
 */

/**
 * Tudo que depende do Spotify: login, retrospectiva, /compartilhar e /demo.
 * Desligada, o app publica só o "Monte seu card" (veja "Spotify desligado" no
 * README). O tipo `boolean` é proposital: com o literal `false`, o TypeScript
 * trataria o código do Spotify como inalcançável.
 */
export const SPOTIFY_ENABLED: boolean = false;
