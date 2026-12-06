import { toPng } from "html-to-image";
import type { MaybeRefOrGetter } from "vue";

/** Bloco na cor de superfície elevada da paleta (--hotten-border) usado no lugar de imagens que não puderem ser baixadas. */
const IMAGE_PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="#2A2238"/></svg>',
)}`;
/** Quantas imagens convertidas ficam guardadas para as próximas exportações. */
const DATA_URL_CACHE_SIZE = 60;

/** Data URLs já convertidas, por URL original (compartilhado entre os cards). */
const dataUrlCache = new Map<string, Promise<string>>();

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Inlines imagens locais diretamente e imagens externas pelo proxy do app. */
function toDataUrl(src: string): Promise<string> {
  const cached = dataUrlCache.get(src);
  if (cached) return cached;

  const url = new URL(src, window.location.origin);
  const requestUrl =
    url.origin === window.location.origin
      ? url.href
      : `/api/image?url=${encodeURIComponent(src)}`;
  const promise = fetch(requestUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Imagem indisponível: ${src}`);
      return response.blob();
    })
    .then(blobToDataUrl);
  promise.catch(() => dataUrlCache.delete(src));

  dataUrlCache.set(src, promise);
  if (dataUrlCache.size > DATA_URL_CACHE_SIZE) {
    dataUrlCache.delete(dataUrlCache.keys().next().value!);
  }
  return promise;
}

/**
 * Troca o `src` de cada imagem do card por um data URL e espera cada uma
 * decodificar. Assim o html-to-image não depende de downloads nem do cache do
 * navegador (no Safari do iOS, imagens ainda não decodificadas saem em branco).
 * Devolve uma função que restaura os `src` originais.
 */
async function inlineImages(root: HTMLElement): Promise<() => void> {
  const images = [...root.querySelectorAll("img")];
  const originals = images.map((img) => img.getAttribute("src"));

  await Promise.all(
    images.map(async (img, i) => {
      const src = originals[i];
      if (!src) return;
      img.src = src.startsWith("data:")
        ? src
        : await toDataUrl(src).catch(() => IMAGE_PLACEHOLDER);
      try {
        await img.decode();
      } catch {
        img.src = IMAGE_PLACEHOLDER;
        await img.decode().catch(() => {});
      }
    }),
  );

  return () =>
    images.forEach((img, i) => {
      const src = originals[i];
      if (src) img.setAttribute("src", src);
    });
}

/**
 * WebKit (Safari e qualquer navegador no iOS) às vezes desenha imagens em
 * branco na primeira passada do html-to-image; a segunda sai certa.
 */
function needsWarmupPass(): boolean {
  const ua = navigator.userAgent;
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isDesktopSafari =
    /Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua);
  return isIOS || isDesktopSafari;
}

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

    const renderOptions = {
      width: toValue(options.width),
      height: toValue(options.height),
      pixelRatio: 1,
      imagePlaceholder: IMAGE_PLACEHOLDER,
    };
    const restoreImages = await inlineImages(element);
    let dataUrl: string;
    try {
      // No WebKit, a 1ª passada só "aquece" o desenho; vale a 2ª.
      if (needsWarmupPass()) await toPng(element, renderOptions);
      dataUrl = await toPng(element, renderOptions);
    } finally {
      restoreImages();
    }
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
