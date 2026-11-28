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
}

export interface TopResponse {
  artists: TopArtist[];
  tracks: TopTrack[];
  albums: TopAlbum[];
}
