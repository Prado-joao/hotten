import type { MaybeRefOrGetter } from "vue";

/** De quanto em quanto tempo o texto é recalculado. */
const TICK_MS = 30_000;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Texto "Atualizado há X minutos" a partir de uma data ISO. O relógio só
 * existe no cliente (evita diferença de hidratação com o SSR) e avança a cada
 * 30 segundos; antes de montar, o texto fica vazio.
 */
export function useUpdatedLabel(fetchedAt: MaybeRefOrGetter<string | undefined>) {
  const now = ref<number | null>(null);
  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    now.value = Date.now();
    timer = setInterval(() => (now.value = Date.now()), TICK_MS);
  });
  onBeforeUnmount(() => clearInterval(timer));

  return computed(() => {
    const iso = toValue(fetchedAt);
    if (!iso || now.value === null) return "";
    const minutes = Math.max(0, Math.floor((now.value - Date.parse(iso)) / 60_000));
    if (minutes < 1) return "Atualizado agora mesmo";
    if (minutes < 60) return `Atualizado há ${plural(minutes, "minuto", "minutos")}`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `Atualizado há ${plural(hours, "hora", "horas")}`;
    return `Atualizado há ${plural(Math.floor(hours / 24), "dia", "dias")}`;
  });
}
