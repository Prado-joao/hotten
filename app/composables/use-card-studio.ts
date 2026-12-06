import type { MaybeRefOrGetter } from "vue";
import { getShareFormat, type ShareFormatInfo, type ShareFormat } from "~/utils/share-formats";

export interface UseCardStudioOptions {
  /** Nome do PNG baixado, a partir do formato escolhido */
  fileName: (size: ShareFormatInfo) => string;
  /** Muda quando o conteúdo do card muda (invalida a imagem já gerada) */
  key: () => string;
  shareTitle: MaybeRefOrGetter<string>;
}

/**
 * Prévia + exportação de um card, o fluxo comum do /montar e do /compartilhar.
 * Liga o `<CardPreview ref="preview">` da página ao useCardExport e devolve o
 * tamanho real do formato escolhido.
 */
export function useCardStudio(
  format: MaybeRefOrGetter<ShareFormat>,
  options: UseCardStudioOptions,
) {
  const size = computed(() => getShareFormat(toValue(format)));
  const preview = useTemplateRef<{ el: HTMLElement | null }>("preview");

  const exporter = useCardExport({
    element: () => preview.value?.el,
    width: () => size.value.width,
    height: () => size.value.height,
    fileName: () => options.fileName(size.value),
    key: options.key,
    shareTitle: options.shareTitle,
  });

  return { size, exporter };
}
