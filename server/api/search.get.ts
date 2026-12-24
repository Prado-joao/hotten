const TYPES: SearchType[] = ["artist", "track", "album"];
const MAX_RESULTS = 10;
const MAX_QUERY_LENGTH = 100;
/** Validade do cache de cada busca, em segundos (10 minutos). */
const CACHE_MAX_AGE = 10 * 60;

/** Capas de um álbum no Deezer. */
interface DeezerCovers {
  cover_big?: string;
  cover_xl?: string;
  cover_medium?: string;
}

/** Item da busca do Deezer: só os campos usados, de artistas, músicas e álbuns. */
interface DeezerItem extends DeezerCovers {
  id: number;
  /** Só artistas */
  name: string;
  /** Só músicas e álbuns */
  title: string;
  artist?: { name?: string };
  album?: DeezerCovers;
  picture_big?: string;
  picture_xl?: string;
  picture_medium?: string;
  nb_fan?: number;
}

/** Busca na API pública do Deezer (sem chave) e normaliza os resultados. */
const searchDeezer = defineCachedFunction(
  async (type: SearchType, query: string): Promise<SearchResponse> => {
    const response = await $fetch<{ data?: DeezerItem[]; error?: { message?: string } }>(
      `https://api.deezer.com/search/${type}`,
      { query: { q: query, limit: MAX_RESULTS }, timeout: 8000 },
    );

    // O Deezer responde erros com status 200 e um campo `error`.
    if (response.error || !Array.isArray(response.data)) {
      throw createError({
        statusCode: 502,
        message: "A busca no Deezer falhou. Tente de novo.",
      });
    }

    const results = response.data.slice(0, MAX_RESULTS).map(
      (item): SearchResult => {
        if (type === "artist") {
          return {
            id: String(item.id),
            name: item.name,
            image: item.picture_big ?? item.picture_xl ?? item.picture_medium,
            fans: typeof item.nb_fan === "number" ? item.nb_fan : undefined,
          };
        }
        if (type === "album") {
          return {
            id: String(item.id),
            name: item.title,
            subtitle: item.artist?.name,
            image: item.cover_big ?? item.cover_xl ?? item.cover_medium,
          };
        }
        return {
          id: String(item.id),
          name: item.title,
          subtitle: item.artist?.name,
          image:
            item.album?.cover_big ?? item.album?.cover_xl ?? item.album?.cover_medium,
        };
      },
    );

    return { results };
  },
  {
    name: "deezer-search",
    maxAge: CACHE_MAX_AGE,
    // Buscas iguais (sem diferenciar maiúsculas) dividem a mesma entrada.
    getKey: (type, query) => `${type}-${cacheKeyPart(query.toLowerCase())}`,
  },
);

export default defineEventHandler(async (event): Promise<SearchResponse> => {
  const { q, type } = getQuery(event);

  if (typeof type !== "string" || !TYPES.includes(type as SearchType)) {
    throw createError({
      statusCode: 400,
      message: `type inválido. Use: ${TYPES.join(", ")}`,
    });
  }
  const query = typeof q === "string" ? q.trim() : "";
  if (!query || query.length > MAX_QUERY_LENGTH) {
    throw createError({
      statusCode: 400,
      message: `q é obrigatório e deve ter até ${MAX_QUERY_LENGTH} caracteres.`,
    });
  }

  return searchDeezer(type as SearchType, query);
});
