export type TopRange = "short_term" | "medium_term" | "long_term";

export interface TopArtist {
  name: string;
  image?: string;
  url?: string;
}

export interface TopTrack {
  name: string;
  artists: string;
  image?: string;
  url?: string;
}

export interface TopAlbum {
  name: string;
  artists: string;
  image?: string;
  url?: string;
  /** Quantas músicas do álbum aparecem entre as mais ouvidas */
  trackCount: number;
  /** Melhor posição (1 a 50) de uma música do álbum entre as mais ouvidas */
  bestPosition: number;
}

/** Rankings de um período */
export interface TopPeriod {
  artists: TopArtist[];
  tracks: TopTrack[];
  albums: TopAlbum[];
}

/** Resposta de GET /api/top: os três períodos de uma vez */
export type TopResponse = Record<TopRange, TopPeriod> & {
  /** Quando os dados foram buscados no Spotify (ISO 8601) */
  fetchedAt: string;
};

/** Usuário exibido na retrospectiva e no card (real ou de demonstração) */
export interface RecapUser {
  name: string;
  avatar?: string;
}
