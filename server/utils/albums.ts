/** Faixa no formato mínimo necessário para o ranking (subconjunto do objeto do Spotify). */
export interface RankableTrack {
  album: {
    id: string;
    name: string;
    artists: { name: string }[];
    images?: { url: string }[];
    external_urls?: { spotify?: string };
  };
}

export interface RankAlbumsOptions {
  /** Quantos álbuns retornar. */
  limit?: number;
  /**
   * Mínimo de músicas para um álbum entrar no ranking principal. Álbuns abaixo
   * disso (ex.: singles com uma música só) só aparecem se faltarem álbuns para
   * completar o `limit`. Use 1 para não filtrar nada.
   */
  minTracks?: number;
}

/** Valor padrão de `minTracks`: deixa de fora álbuns com uma música só. */
export const MIN_TRACKS_PER_ALBUM = 2;

/**
 * Calcula o top de álbuns a partir das músicas mais ouvidas, já ordenadas.
 *
 * Cada música vale `tracks.length - posição` pontos (com 50 músicas: 50 para a
 * 1ª, 49 para a 2ª...), e cada álbum soma os pontos das suas músicas. O
 * desempate é pelo número de músicas e, depois, pela melhor posição.
 */
export function rankAlbums(
  tracks: RankableTrack[],
  { limit = 10, minTracks = MIN_TRACKS_PER_ALBUM }: RankAlbumsOptions = {},
): TopAlbum[] {
  const groups = new Map<
    string,
    { album: RankableTrack["album"]; score: number; count: number; best: number }
  >();

  tracks.forEach((track, index) => {
    const { album } = track;
    if (!album?.id) return;

    const points = tracks.length - index;
    const group = groups.get(album.id);
    if (group) {
      group.score += points;
      group.count += 1;
    } else {
      groups.set(album.id, { album, score: points, count: 1, best: index });
    }
  });

  const ranked = [...groups.values()].sort(
    (a, b) => b.score - a.score || b.count - a.count || a.best - b.best,
  );

  // Os álbuns que atingem o mínimo vêm primeiro; os demais só completam a lista.
  const main = ranked.filter((g) => g.count >= minTracks);
  const fill = ranked.filter((g) => g.count < minTracks);

  return [...main, ...fill].slice(0, limit).map(({ album, count, best }) => ({
    name: album.name,
    artists: album.artists.map((a) => a.name).join(", "),
    image: album.images?.[0]?.url,
    url: album.external_urls?.spotify,
    trackCount: count,
    bestPosition: best + 1,
  }));
}
