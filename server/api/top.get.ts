const RANGES: TopRange[] = ["short_term", "medium_term", "long_term"];

/** Quantos itens de cada lista são exibidos. */
const TOP_LIMIT = 10;
/** Quantas músicas são buscadas para calcular o top de álbuns (máximo do Spotify). */
const TRACKS_FOR_ALBUMS = 50;

export default defineEventHandler(async (event): Promise<TopResponse> => {
  const { range = "short_term" } = getQuery(event);
  if (typeof range !== "string" || !RANGES.includes(range as TopRange)) {
    throw createError({
      statusCode: 400,
      message: `range inválido. Use: ${RANGES.join(", ")}`,
    });
  }

  const token = await getSpotifyToken(event);
  const headers = { Authorization: `Bearer ${token}` };
  const base = "https://api.spotify.com/v1/me/top";

  // Uma única busca de 50 músicas serve para o top 10 e para o cálculo dos álbuns.
  const [artists, tracks] = await Promise.all([
    $fetch<any>(`${base}/artists`, {
      headers,
      query: { time_range: range, limit: TOP_LIMIT },
    }),
    $fetch<any>(`${base}/tracks`, {
      headers,
      query: { time_range: range, limit: TRACKS_FOR_ALBUMS },
    }),
  ]);

  return {
    artists: artists.items.map((a: any) => ({
      name: a.name,
      image: a.images?.[0]?.url,
      url: a.external_urls?.spotify,
    })),
    tracks: tracks.items.slice(0, TOP_LIMIT).map((t: any) => ({
      name: t.name,
      artists: t.artists.map((a: any) => a.name).join(", "),
      image: t.album?.images?.[0]?.url,
      url: t.external_urls?.spotify,
    })),
    albums: rankAlbums(tracks.items, { limit: TOP_LIMIT }),
  };
});
