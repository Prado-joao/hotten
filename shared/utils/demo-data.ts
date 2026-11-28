import type {
  RecapUser,
  TopAlbum,
  TopArtist,
  TopPeriod,
  TopResponse,
  TopTrack,
} from "../types/top";

/*
 * Dados fixos do modo demonstração (/demo). Artistas, músicas e álbuns são
 * fictícios, e as imagens são SVGs gerados aqui (gradiente + iniciais), sem
 * nenhuma imagem real do Spotify ou de terceiros.
 */

/** Imagem de exemplo: gradiente na cor `hue` com as iniciais de `label`. */
function placeholderImage(label: string, hue: number): string {
  const initials = label
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="hsl(${hue},65%,50%)"/>` +
    `<stop offset="1" stop-color="hsl(${(hue + 50) % 360},70%,22%)"/>` +
    `</linearGradient></defs>` +
    `<rect width="300" height="300" fill="url(#g)"/>` +
    `<text x="150" y="150" dominant-baseline="central" text-anchor="middle" ` +
    `font-family="Arial, Helvetica, sans-serif" font-size="110" font-weight="700" ` +
    `fill="#ffffff" fill-opacity="0.9">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const ARTISTS = [
  "Luna Vale",
  "Os Tropicais",
  "Marco Reis",
  "Nébula",
  "Clara Monte",
  "DJ Aurora",
  "Trio Maré",
  "Vento Sul",
  "Kaio Bento",
  "Selva Neon",
  "Ana Lis",
  "Rádio Cometa",
];

const artist = (index: number): TopArtist => ({
  name: ARTISTS[index]!,
  image: placeholderImage(ARTISTS[index]!, (index * 47) % 360),
});

const ALBUMS: { name: string; artist: number }[] = [
  { name: "Noites de Néon", artist: 0 },
  { name: "Verão Sem Fim", artist: 1 },
  { name: "Estrada Aberta", artist: 2 },
  { name: "Órbita", artist: 3 },
  { name: "Casa do Vento", artist: 4 },
  { name: "Pista Livre", artist: 5 },
  { name: "Maré Alta", artist: 6 },
  { name: "Sul", artist: 7 },
  { name: "Primeira Vez", artist: 8 },
  { name: "Floresta Elétrica", artist: 9 },
  { name: "Cartas", artist: 10 },
  { name: "Frequência", artist: 11 },
];

const albumImage = (index: number) =>
  placeholderImage(ALBUMS[index]!.name, (index * 61 + 120) % 360);

const TRACKS: { name: string; album: number; feat?: number }[] = [
  { name: "Luz da Cidade", album: 0 },
  { name: "Onda Boa", album: 1, feat: 5 },
  { name: "Quilômetro Zero", album: 2 },
  { name: "Gravidade", album: 3 },
  { name: "Janela Aberta", album: 4 },
  { name: "Até o Sol Nascer", album: 5, feat: 0 },
  { name: "Sal e Areia", album: 6 },
  { name: "Céu de Abril", album: 0 },
  { name: "Ventania", album: 7 },
  { name: "Primeiro Passo", album: 8 },
  { name: "Selvagem", album: 9 },
  { name: "Carta Aberta", album: 10 },
  { name: "Sintonia", album: 11, feat: 3 },
  { name: "Neon", album: 0 },
  { name: "Horizonte", album: 2 },
];

const track = (index: number): TopTrack => {
  const { name, album, feat } = TRACKS[index]!;
  const main = ARTISTS[ALBUMS[album]!.artist]!;
  return {
    name,
    artists: feat === undefined ? main : `${main}, ${ARTISTS[feat]}`,
    image: albumImage(album),
  };
};

const album = (
  index: number,
  trackCount: number,
  bestPosition: number,
): TopAlbum => ({
  name: ALBUMS[index]!.name,
  artists: ARTISTS[ALBUMS[index]!.artist]!,
  image: albumImage(index),
  trackCount,
  bestPosition,
});

/** Monta um período a partir dos índices das listas acima. */
const period = (
  artists: number[],
  tracks: number[],
  albums: [index: number, trackCount: number, bestPosition: number][],
): TopPeriod => ({
  artists: artists.map(artist),
  tracks: tracks.map(track),
  albums: albums.map(([index, count, best]) => album(index, count, best)),
});

export const DEMO_USER: RecapUser = {
  name: "Visitante",
  avatar: placeholderImage("Visitante", 140),
};

export const DEMO_TOP: TopResponse = {
  short_term: period(
    [0, 3, 1, 5, 2, 7, 4, 9, 6, 8],
    [0, 3, 1, 7, 5, 12, 2, 13, 9, 4],
    [
      [0, 4, 1],
      [3, 3, 2],
      [1, 3, 3],
      [2, 2, 7],
      [5, 2, 5],
      [11, 2, 6],
      [4, 2, 10],
      [8, 2, 9],
      [7, 1, 12],
      [6, 1, 15],
    ],
  ),
  medium_term: period(
    [3, 0, 2, 1, 4, 6, 5, 10, 7, 11],
    [3, 2, 0, 14, 6, 1, 4, 11, 12, 7],
    [
      [3, 3, 1],
      [2, 3, 2],
      [0, 3, 3],
      [6, 2, 5],
      [1, 2, 6],
      [4, 2, 7],
      [10, 2, 8],
      [11, 2, 9],
      [5, 1, 11],
      [9, 1, 14],
    ],
  ),
  long_term: period(
    [2, 4, 0, 6, 3, 11, 1, 10, 9, 5],
    [2, 4, 14, 6, 0, 11, 10, 3, 13, 8],
    [
      [2, 4, 1],
      [4, 3, 2],
      [0, 3, 5],
      [6, 3, 4],
      [10, 2, 6],
      [9, 2, 7],
      [3, 2, 8],
      [11, 2, 10],
      [7, 1, 12],
      [1, 1, 13],
    ],
  ),
  fetchedAt: "2026-01-01T12:00:00.000Z",
};
