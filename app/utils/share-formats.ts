export type ShareFormat = "story" | "square";

export interface ShareFormatInfo {
  value: ShareFormat;
  label: string;
  /** Usado no nome do arquivo baixado */
  slug: string;
  width: number;
  height: number;
}

/** Formatos do card de compartilhamento, com o tamanho real da imagem gerada. */
export const SHARE_FORMATS: ShareFormatInfo[] = [
  { value: "story", label: "Stories", slug: "stories", width: 1080, height: 1920 },
  { value: "square", label: "Quadrado", slug: "quadrado", width: 1080, height: 1080 },
];

/** Dados de um formato; formato desconhecido cai no primeiro (stories). */
export const getShareFormat = (format: ShareFormat): ShareFormatInfo =>
  SHARE_FORMATS.find((f) => f.value === format) ?? SHARE_FORMATS[0]!;
