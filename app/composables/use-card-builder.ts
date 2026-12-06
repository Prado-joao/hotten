import type { ShareFormat } from "~/utils/share-formats";
import type { ConfirmOptions } from "~/composables/use-confirm-dialog";

/** Máximo de itens num card "Monte seu card". */
export const CARD_BUILDER_MAX_ITEMS = 10;

/**
 * Chaves onde versões anteriores salvavam o card. O card não é mais salvo
 * (recarregar a tela começa do zero); as chaves só são apagadas.
 */
const STALE_STORAGE_KEYS = ["hotten:card-builder:v1", "soundprint:card-builder:v1"];

export interface UseCardBuilderOptions {
  /**
   * Pergunta antes de trocar de tipo com itens na lista. Padrão: a modal do
   * `useConfirmDialog`. Resolve com `true` para seguir com a troca.
   */
  confirm?: (options: ConfirmOptions) => boolean | Promise<boolean>;
}

/**
 * Estado do "Monte seu card": um tipo por card, até 10 itens sem repetição
 * (o 1º é o favorito), título editável. Fica só em memória: recarregar a tela começa do zero.
 */
export function useCardBuilder(options: UseCardBuilderOptions = {}) {
  const { confirm: confirmDialog } = useConfirmDialog();
  const type = ref<SearchType>("album");
  const items = ref<SearchResult[]>([]);
  /** Título digitado pelo usuário; `null` usa o padrão do tipo. */
  const customTitle = ref<string | null>(null);
  /** Formato da imagem; trocar de tipo não muda o formato. */
  const format = ref<ShareFormat>("story");

  const defaultTitle = computed(() => cardTypeInfo(type.value).defaultTitle);
  /** Título usado no card: o digitado ou, se vazio, o padrão do tipo. */
  const title = computed(() =>
    customTitle.value?.trim() ? customTitle.value.trim() : defaultTitle.value,
  );

  const count = computed(() => items.value.length);
  const isFull = computed(() => count.value >= CARD_BUILDER_MAX_ITEMS);
  const has = (id: string) => items.value.some((item) => item.id === id);

  /** Adiciona ao fim da lista. Devolve `false` se a lista está cheia ou o item já está nela. */
  function add(item: SearchResult): boolean {
    if (isFull.value || has(item.id)) return false;
    items.value = [...items.value, item];
    return true;
  }

  function remove(id: string) {
    items.value = items.value.filter((item) => item.id !== id);
  }

  /** Move o item da posição `from` para `to` (índices a partir de 0). */
  function move(from: number, to: number) {
    const list = [...items.value];
    if (from === to || to < 0 || to >= list.length) return;
    const [item] = list.splice(from, 1);
    if (!item) return;
    list.splice(to, 0, item);
    items.value = list;
  }
  const moveUp = (index: number) => move(index, index - 1);
  const moveDown = (index: number) => move(index, index + 1);

  /**
   * Troca o tipo do card, limpando a lista e o título (que volta ao padrão do
   * novo tipo). Se houver algo a perder, pede confirmação antes. Resolve com
   * `true` se o tipo mudou.
   */
  /**
   * O que se perde ao limpar a montagem, pronto para uma frase
   * ("os 3 itens da lista e o título"). `null` quando não há nada a perder.
   */
  const unsavedSummary = computed(() => {
    const n = items.value.length;
    const parts = [
      n > 0 && `${n === 1 ? "o item" : `os ${n} itens`} da lista`,
      !!customTitle.value?.trim() && "o título",
    ].filter(Boolean);
    return parts.length ? parts.join(" e ") : null;
  });

  async function setType(next: SearchType): Promise<boolean> {
    if (next === type.value) return false;
    const lost = unsavedSummary.value;
    if (lost) {
      const confirm = options.confirm ?? confirmDialog;
      const ok = await confirm({
        title: `Trocar para ${cardTypeInfo(next).label.toLowerCase()}?`,
        message: `Isso limpa ${lost}.`,
        confirmLabel: "Trocar",
      });
      // A lista pode ter mudado enquanto a modal estava aberta.
      if (!ok || next === type.value) return false;
    }
    type.value = next;
    items.value = [];
    customTitle.value = null;
    return true;
  }

  function clear() {
    items.value = [];
  }

  // Limpa o que versões anteriores deixaram salvo no navegador.
  onMounted(() => {
    try {
      for (const key of STALE_STORAGE_KEYS) window.localStorage.removeItem(key);
    } catch {
      // Storage bloqueado: não há nada a limpar.
    }
  });

  return {
    type: readonly(type),
    items: readonly(items),
    /** Ligue ao campo de título; vazio (ou `null`) usa o título padrão. */
    customTitle,
    /** Ligue às abas de formato. */
    format,
    title,
    defaultTitle,
    count,
    isFull,
    max: CARD_BUILDER_MAX_ITEMS,
    unsavedSummary,
    has,
    add,
    remove,
    move,
    moveUp,
    moveDown,
    setType,
    clear,
  };
}
