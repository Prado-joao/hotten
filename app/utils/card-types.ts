/** Tipos de card do "Monte seu card", com os textos de cada um. */
export const CARD_TYPES: {
  value: SearchType;
  /** Rótulo da aba */
  label: string;
  /** Título padrão do card */
  defaultTitle: string;
  /** Texto de exemplo da busca */
  placeholder: string;
}[] = [
  {
    value: "album",
    label: "Álbuns",
    defaultTitle: "Meus 10 álbuns favoritos",
    placeholder: "Busque um álbum",
  },
  {
    value: "track",
    label: "Músicas",
    defaultTitle: "Minhas 10 músicas favoritas",
    placeholder: "Busque uma música",
  },
  {
    value: "artist",
    label: "Artistas",
    defaultTitle: "Meus 10 artistas favoritos",
    placeholder: "Busque um artista",
  },
];

export const cardTypeInfo = (type: SearchType) =>
  CARD_TYPES.find((t) => t.value === type) ?? CARD_TYPES[0]!;
