export type ShareFormat = "story" | "square";

/** Formatos do card de compartilhamento, com o tamanho real da imagem gerada. */
export const SHARE_FORMATS: {
  value: ShareFormat;
  label: string;
  /** Usado no nome do arquivo baixado */
  slug: string;
  width: number;
  height: number;
}[] = [
  { value: "story", label: "Stories", slug: "stories", width: 1080, height: 1920 },
  { value: "square", label: "Quadrado", slug: "quadrado", width: 1080, height: 1080 },
];
