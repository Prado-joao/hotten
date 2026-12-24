import type { H3Event } from "h3";
import type { RankableTrack } from "../utils/albums";

const RANGES: TopRange[] = ["short_term", "medium_term", "long_term"];

/** Quantos itens de cada lista são exibidos. */
const TOP_LIMIT = 10;
/** Quantas músicas são buscadas para calcular o top de álbuns (máximo do Spotify). */
const TRACKS_FOR_ALBUMS = 50;
/** Validade do cache por usuário, em segundos (6 horas). */
const CACHE_MAX_AGE = 6 * 60 * 60;

/** Artista em /me/top/artists do Spotify (só os campos usados). */
interface SpotifyArtist {
  name: string;
  images?: { url: string }[];
  external_urls?: { spotify?: string };
}

/** Música em /me/top/tracks do Spotify (só os campos usados). */
interface SpotifyTrack extends RankableTrack {
  name: string;
  artists: { name: string }[];
  external_urls?: { spotify?: string };
}

async function fetchTopPeriod(token: string, range: TopRange): Promise<TopPeriod> {
  const headers = { Authorization: `Bearer ${token}` };
  const base = "https://api.spotify.com/v1/me/top";

  // Uma única busca de 50 músicas serve para o top 10 e para o cálculo dos álbuns.
  const [artists, tracks] = await Promise.all([
    $fetch<{ items: SpotifyArtist[] }>(`${base}/artists`, {
      headers,
      query: { time_range: range, limit: TOP_LIMIT },
    }),
    $fetch<{ items: SpotifyTrack[] }>(`${base}/tracks`, {
      headers,
      query: { time_range: range, limit: TRACKS_FOR_ALBUMS },
    }),
  ]);

  return {
    artists: artists.items.map((a) => ({
      name: a.name,
      image: a.images?.[0]?.url,
      url: a.external_urls?.spotify,
    })),
    tracks: tracks.items.slice(0, TOP_LIMIT).map((t) => ({
      name: t.name,
      artists: t.artists.map((a) => a.name).join(", "),
      image: t.album?.images?.[0]?.url,
      url: t.external_urls?.spotify,
    })),
    albums: rankAlbums(tracks.items, { limit: TOP_LIMIT }),
  };
}

/**
 * Busca os três períodos em paralelo, com cache de 6 horas por usuário.
 * `userId` e `refresh` só existem para a chave e a invalidação do cache.
 */
const getTopForUser = defineCachedFunction(
  async (event: H3Event, _userId: string, _refresh: boolean): Promise<TopResponse> => {
    // O token só é lido (e renovado, se preciso) quando o cache não serve.
    const token = await getSpotifyToken(event);
    const periods = await Promise.all(RANGES.map((range) => fetchTopPeriod(token, range)));

    return {
      short_term: periods[0]!,
      medium_term: periods[1]!,
      long_term: periods[2]!,
      fetchedAt: new Date().toISOString(),
    };
  },
  {
    name: "spotify-top",
    maxAge: CACHE_MAX_AGE,
    // Sem stale-while-revalidate: depois de 6 horas, busca dados novos antes de responder.
    swr: false,
    // A chave é o ID do usuário, então o cache nunca é compartilhado entre contas.
    getKey: (_event, userId) => cacheKeyPart(userId),
    // refresh=true descarta a entrada atual e grava o resultado novo no cache.
    shouldInvalidateCache: (_event, _userId, refresh) => refresh,
  },
);

export default defineEventHandler(async (event) => {
  const { user } = await requireUserSession(event);
  const refresh = getQuery(event).refresh === "true";

  return getTopForUser(event, user.id, refresh);
});
