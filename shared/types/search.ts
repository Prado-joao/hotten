/** Tipos que dá para buscar e usar num card "Monte seu card". */
export type SearchType = "artist" | "track" | "album";

/** Resultado de busca normalizado (também é o item guardado no card). */
export interface SearchResult {
  /** ID no Deezer */
  id: string;
  name: string;
  /** Artista (músicas e álbuns) */
  subtitle?: string;
  /** Imagem de 500×500 */
  image?: string;
  /** Número de fãs no Deezer (só artistas), para diferenciar nomes iguais */
  fans?: number;
}

/** Resposta de GET /api/search */
export interface SearchResponse {
  results: SearchResult[];
}
