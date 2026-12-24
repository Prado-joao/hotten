/**
 * Proxy de imagens para a geração do card: serve as capas e fotos pela mesma
 * origem do app, para o navegador poder convertê-las em data URL.
 */

/** Só estes hosts de imagem do Spotify e do Deezer são aceitos. */
const ALLOWED_HOSTS = new Set([
  "i.scdn.co",
  "mosaic.scdn.co",
  "image-cdn-ak.spotifycdn.com",
  "image-cdn-fa.spotifycdn.com",
  "cdn-images.dzcdn.net",
  "e-cdns-images.dzcdn.net",
]);
const MAX_BYTES = 5 * 1024 * 1024;
const TIMEOUT_MS = 8000;
/** As URLs dessas CDNs mudam quando a imagem muda: dá para guardar por 30 dias. */
const CACHE_CONTROL = "public, max-age=2592000, immutable";

function parseAllowedUrl(value: unknown): URL | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const allowed =
      url.protocol === "https:" &&
      !url.port &&
      !url.username &&
      !url.password &&
      ALLOWED_HOSTS.has(url.hostname);
    return allowed ? url : null;
  } catch {
    return null;
  }
}

export default defineEventHandler(async (event) => {
  const url = parseAllowedUrl(getQuery(event).url);
  if (!url) {
    throw createError({
      statusCode: 400,
      message: "URL de imagem inválida ou de um domínio não permitido.",
    });
  }

  // Sem seguir redirecionamentos: a resposta tem de vir do host validado. Com
  // "manual", um 3xx chega como está e cai no 502 abaixo ("error" não existe no
  // Cloudflare Workers).
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  }).catch(() => null);

  const contentType = response?.headers.get("content-type") ?? "";
  const declaredSize = Number(response?.headers.get("content-length") ?? 0);
  if (!response?.ok || !contentType.startsWith("image/") || declaredSize > MAX_BYTES) {
    throw createError({ statusCode: 502, message: "Não foi possível obter a imagem." });
  }

  const body = new Uint8Array(await response.arrayBuffer());
  if (body.byteLength > MAX_BYTES) {
    throw createError({ statusCode: 502, message: "Imagem grande demais." });
  }

  setResponseHeaders(event, {
    "content-type": contentType,
    "cache-control": CACHE_CONTROL,
    "x-content-type-options": "nosniff",
  });
  return body;
});
