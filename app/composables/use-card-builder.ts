import type { ShareFormat } from "~/utils/share-formats";

/** Máximo de itens num card "Monte seu card". */
export const CARD_BUILDER_MAX_ITEMS = 10;

const STORAGE_KEY = "hotten:card-builder:v1";
/** Chave do nome anterior do projeto (SoundPrint), migrada na primeira carga. */
const LEGACY_STORAGE_KEY = "soundprint:card-builder:v1";

interface StoredCard {
  type: SearchType;
  /** `null` = título padrão do tipo */
  customTitle: string | null;
  items: SearchResult[];
  /** Formato da imagem (stories ou quadrado) */
  format: ShareFormat;
}

export interface UseCardBuilderOptions {
  /**
   * Pergunta antes de trocar de tipo com itens na lista. Padrão:
   * `window.confirm`. Devolve `true` para seguir com a troca.
   */
  confirm?: (message: string) => boolean;
}

/**
 * Lê o card salvo. Na primeira carga depois da troca de nome, copia o dado da
 * chave antiga para a nova e só então apaga a antiga (se gravar falhar, nada
 * se perde).
 */
function readStoredCard(): string | null {
  const storage = window.localStorage;
  const current = storage.getItem(STORAGE_KEY);
  if (current !== null) return current;
  const legacy = storage.getItem(LEGACY_STORAGE_KEY);
  if (legacy !== null) {
    try {
      storage.setItem(STORAGE_KEY, legacy);
      storage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Sem espaço para gravar: usa o dado antigo e tenta migrar na próxima carga.
    }
  }
  return legacy;
}

const isSearchType = (value: unknown): value is SearchType =>
  value === "artist" || value === "track" || value === "album";

const isShareFormat = (value: unknown): value is ShareFormat =>
  value === "story" || value === "square";

const isSearchResult = (value: unknown): value is SearchResult =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as SearchResult).id === "string" &&
  typeof (value as SearchResult).name === "string";

/**
 * Estado do "Monte seu card": um tipo por card, até 10 itens sem repetição
 * (o 1º é o favorito), título editável e persistência no localStorage.
 */
export function useCardBuilder(options: UseCardBuilderOptions = {}) {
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
   * novo tipo). Se houver algo a perder, pede confirmação antes. Devolve
   * `true` se o tipo mudou.
   */
  function setType(next: SearchType): boolean {
    if (next === type.value) return false;
    const hasTitle = !!customTitle.value?.trim();
    if (items.value.length > 0 || hasTitle) {
      const lost = [
        items.value.length > 0 &&
          `os ${items.value.length} ${items.value.length === 1 ? "item" : "itens"} da lista`,
        hasTitle && "o título",
      ]
        .filter(Boolean)
        .join(" e ");
      const confirm =
        options.confirm ?? ((message: string) => window.confirm(message));
      const ok = confirm(
        `Trocar para ${cardTypeInfo(next).label.toLowerCase()} limpa ${lost}. Continuar?`,
      );
      if (!ok) return false;
    }
    type.value = next;
    items.value = [];
    customTitle.value = null;
    return true;
  }

  function clear() {
    items.value = [];
  }

  // Persistência: carrega no cliente depois de montar (o SSR usa o estado
  // inicial, sem diferença de hidratação) e salva a cada mudança.
  const loaded = ref(false);

  onMounted(() => {
    try {
      const raw = readStoredCard();
      const saved = raw ? (JSON.parse(raw) as Partial<StoredCard>) : null;
      if (saved && isSearchType(saved.type)) {
        type.value = saved.type;
        customTitle.value =
          typeof saved.customTitle === "string" ? saved.customTitle : null;
        const seen = new Set<string>();
        items.value = (Array.isArray(saved.items) ? saved.items : [])
          .filter(isSearchResult)
          .filter((item) => !seen.has(item.id) && seen.add(item.id))
          .slice(0, CARD_BUILDER_MAX_ITEMS);
        if (isShareFormat(saved.format)) format.value = saved.format;
      }
    } catch {
      // Storage bloqueado ou dado corrompido: começa do zero.
    }
    loaded.value = true;
  });

  watch(
    [type, customTitle, items, format],
    () => {
      if (!loaded.value) return;
      const data: StoredCard = {
        type: type.value,
        customTitle: customTitle.value,
        items: items.value,
        format: format.value,
      };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch {
        // Sem storage (ex.: aba anônima com bloqueio): segue só em memória.
      }
    },
    { deep: true },
  );

  return {
    type: readonly(type),
    items: readonly(items),
    /** Ligue ao campo de título; vazio (ou `null`) usa o título padrão. */
    customTitle,
    /** Ligue às abas de formato; é salvo junto com o resto. */
    format,
    title,
    defaultTitle,
    count,
    isFull,
    max: CARD_BUILDER_MAX_ITEMS,
    loaded: readonly(loaded),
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
