import { toPng } from "html-to-image";
import type { MaybeRefOrGetter } from "vue";

/** GIF transparente 1x1 usado no lugar de imagens que não puderem ser baixadas. */
const IMAGE_PLACEHOLDER =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

export interface UseCardExportOptions {
  /** Elemento do card, no tamanho real. */
  element: MaybeRefOrGetter<HTMLElement | null | undefined>;
  width: MaybeRefOrGetter<number>;
  height: MaybeRefOrGetter<number>;
  fileName: MaybeRefOrGetter<string>;
  /**
   * Identifica o conteúdo atual do card. O PNG gerado é reaproveitado enquanto
   * a chave não muda, servindo para "Baixar" e "Compartilhar" sem gerar de novo.
   */
  key: MaybeRefOrGetter<string>;
  /** Título enviado junto no compartilhamento nativo. */
  shareTitle: MaybeRefOrGetter<string>;
}

export type CardExport = ReturnType<typeof useCardExport>;

/**
 * Gera o PNG de um card com html-to-image e oferece "Baixar imagem" e o
 * compartilhamento nativo (Web Share API com arquivos, só no celular).
 */
export function useCardExport(options: UseCardExportOptions) {
  const generating = ref(false);
  const message = ref("");
  const canNativeShare = ref(false);

  let image: { key: string; file: File; url: string } | null = null;

  async function getImage() {
    const key = toValue(options.key);
    if (image?.key === key) return image;
    const element = toValue(options.element);
    if (!element) throw new Error("Card não encontrado");

    const dataUrl = await toPng(element, {
      width: toValue(options.width),
      height: toValue(options.height),
      pixelRatio: 1,
      imagePlaceholder: IMAGE_PLACEHOLDER,
    });
    const blob = await (await fetch(dataUrl)).blob();

    if (image) URL.revokeObjectURL(image.url);
    image = {
      key,
      file: new File([blob], toValue(options.fileName), { type: "image/png" }),
      url: URL.createObjectURL(blob),
    };
    return image;
  }

  async function run(task: () => Promise<void>) {
    if (generating.value) return;
    generating.value = true;
    message.value = "";
    try {
      await task();
    } catch (err) {
      console.error(err);
      message.value = "Não foi possível gerar a imagem.";
    } finally {
      generating.value = false;
    }
  }

  function download() {
    return run(async () => {
      const { url, file } = await getImage();
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
    });
  }

  function share() {
    return run(async () => {
      const { file } = await getImage();
      try {
        await navigator.share({ files: [file], title: toValue(options.shareTitle) });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        // Alguns navegadores (ex.: Safari) recusam o compartilhamento se gerar
        // a imagem demorou. Ela já fica pronta, então o próximo toque funciona.
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          message.value = "A imagem está pronta. Toque em Compartilhar de novo.";
          return;
        }
        throw err;
      }
    });
  }

  onMounted(() => {
    const probe = new File([""], "card.png", { type: "image/png" });
    canNativeShare.value =
      window.matchMedia("(pointer: coarse)").matches &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [probe] });
  });
  onBeforeUnmount(() => {
    if (image) URL.revokeObjectURL(image.url);
  });

  return {
    generating: readonly(generating),
    message: readonly(message),
    canNativeShare: readonly(canNativeShare),
    download,
    share,
  };
}
