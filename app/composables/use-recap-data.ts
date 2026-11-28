import type { Ref } from "vue";

/** Se a página atual é do modo demonstração (rotas sob /demo). */
export function useDemoMode() {
  const route = useRoute();
  return computed(
    () => route.path === "/demo" || route.path.startsWith("/demo/"),
  );
}

export interface RecapData {
  demo: boolean;
  user: Readonly<Ref<RecapUser | null>>;
  data: Ref<TopResponse | undefined>;
  status: Readonly<Ref<string>>;
  refreshing: Readonly<Ref<boolean>>;
  refreshError: Readonly<Ref<boolean>>;
  /** Busca dados novos ignorando o cache do servidor (sem efeito no demo). */
  refresh: () => Promise<void>;
}

/**
 * Dados da retrospectiva usados pela tela e pelo card. No modo demonstração,
 * devolve os dados fixos de `shared/utils/demo-data.ts` sem chamar a API, para
 * que os mesmos componentes sirvam às duas versões.
 */
export async function useRecapData(): Promise<RecapData> {
  const demo = useDemoMode().value;
  const { user } = useUserSession();

  if (demo) {
    return {
      demo,
      user: computed(() => DEMO_USER),
      data: ref(DEMO_TOP),
      status: ref("success"),
      refreshing: ref(false),
      refreshError: ref(false),
      refresh: async () => {},
    };
  }

  // Os três períodos chegam numa única requisição; trocar de aba não busca nada.
  const { data, status } = await useFetch<TopResponse>("/api/top");

  // "Atualizar": os dados antigos continuam na tela até os novos chegarem,
  // porque `data` só é trocado no fim.
  const refreshing = ref(false);
  const refreshError = ref(false);

  async function refresh() {
    if (refreshing.value) return;
    refreshing.value = true;
    refreshError.value = false;
    try {
      data.value = await $fetch<TopResponse>("/api/top", {
        query: { refresh: "true" },
      });
    } catch {
      refreshError.value = true;
    } finally {
      refreshing.value = false;
    }
  }

  return {
    demo,
    user: computed(() =>
      user.value ? { name: user.value.name, avatar: user.value.avatar } : null,
    ),
    data,
    status,
    refreshing,
    refreshError,
    refresh,
  };
}
