import type { Ref } from "vue";

/** Espera depois da última tecla antes de buscar. */
const SEARCH_DEBOUNCE_MS = 350;
/** Busca a partir de quantos caracteres. */
export const MIN_QUERY_LENGTH = 2;

/**
 * Busca no Deezer (via /api/search) para o Monte seu card: espera a pessoa
 * parar de digitar e cancela a busca anterior quando chega uma nova.
 */
export function useCardSearch(type: Ref<SearchType>) {
  const query = ref("");
  const results = ref<SearchResult[]>([]);
  const searching = ref(false);
  const error = ref("");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | null = null;

  async function search(q: string, searchType: SearchType) {
    const current = new AbortController();
    controller = current;
    try {
      const response = await $fetch<SearchResponse>("/api/search", {
        query: { q, type: searchType },
        signal: current.signal,
      });
      results.value = response.results;
      error.value = "";
    } catch {
      if (current.signal.aborted) return;
      results.value = [];
      error.value = "Não foi possível buscar agora. Tente de novo.";
    } finally {
      if (!current.signal.aborted) searching.value = false;
    }
  }

  function cancel() {
    clearTimeout(timer);
    controller?.abort();
  }

  watch([query, type], () => {
    cancel();
    const q = query.value.trim();
    if (q.length < MIN_QUERY_LENGTH) {
      results.value = [];
      searching.value = false;
      error.value = "";
      return;
    }
    searching.value = true;
    const searchType = type.value;
    timer = setTimeout(() => search(q, searchType), SEARCH_DEBOUNCE_MS);
  });

  onBeforeUnmount(cancel);

  return { query, results, searching, error };
}
