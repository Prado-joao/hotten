const RANGES = ["short_term", "medium_term", "long_term"] as const;
type Range = (typeof RANGES)[number];

export default defineEventHandler(async (event) => {
  const { range = "short_term" } = getQuery(event);
  if (typeof range !== "string" || !RANGES.includes(range as Range)) {
    throw createError({
      statusCode: 400,
      message: `range inválido. Use: ${RANGES.join(", ")}`,
    });
  }

  const token = await getSpotifyToken(event);
  const headers = { Authorization: `Bearer ${token}` };
  const base = "https://api.spotify.com/v1/me/top";
  const query = { time_range: range, limit: 10 };

  const [artists, tracks] = await Promise.all([
    $fetch<any>(`${base}/artists`, { headers, query }),
    $fetch<any>(`${base}/tracks`, { headers, query }),
  ]);

  return {
    artists: artists.items.map((a: any) => ({
      name: a.name,
      image: a.images?.[0]?.url,
      url: a.external_urls?.spotify,
    })),
    tracks: tracks.items.map((t: any) => ({
      name: t.name,
      artists: t.artists.map((a: any) => a.name).join(", "),
      image: t.album?.images?.[0]?.url,
      url: t.external_urls?.spotify,
    })),
  };
});
