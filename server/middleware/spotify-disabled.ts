/** Rotas do servidor que só existem com o Spotify ligado. */
const SPOTIFY_ROUTES = new Set(["/auth/spotify", "/api/top"]);

/** Com SPOTIFY_ENABLED desligada, as rotas do Spotify respondem 404. */
export default defineEventHandler((event) => {
  if (SPOTIFY_ENABLED) return;
  // O roteador do Nitro ignora a barra final, então ela também é ignorada aqui.
  const path = getRequestURL(event).pathname.replace(/\/+$/, "");
  if (SPOTIFY_ROUTES.has(path)) {
    throw createError({ statusCode: 404, message: "Página não encontrada." });
  }
});
