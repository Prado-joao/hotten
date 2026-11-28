<script setup lang="ts">
/**
 * Campo de busca com resultados num dropdown sobreposto (padrão "combobox"
 * do WAI-ARIA). A busca em si fica com quem usa o componente: aqui só ficam a
 * abertura e o fechamento, o teclado e a acessibilidade.
 */
const props = defineProps<{
  /** id do campo */
  inputId: string;
  /** Rótulo visível do campo */
  label: string;
  type: SearchType;
  results: SearchResult[];
  searching: boolean;
  error: string;
  /** Caracteres mínimos para buscar e abrir o dropdown */
  minLength: number;
  placeholder: string;
  isAdded: (id: string) => boolean;
  /** Lista do card cheia: nenhum resultado pode ser adicionado */
  full: boolean;
}>();

const emit = defineEmits<{
  add: [result: SearchResult];
  remove: [id: string];
}>();
const query = defineModel<string>({ required: true });

/** Altura máxima do dropdown no desktop (no celular, vale o espaço visível). */
const DESKTOP_MAX_HEIGHT = 320;
/** Altura mínima, mesmo com pouco espaço (aí a página rola). */
const MIN_HEIGHT = 160;
/** Espaço entre o campo e o dropdown, e entre o dropdown e o fim da tela. */
const GAP = 8;
const BOTTOM_MARGIN = 12;
/** Espera o teclado do celular abrir antes de rolar a página. */
const FOCUS_SCROLL_DELAY_MS = 250;
/**
 * Tempo entre o toque no campo (ou o Tab) e o foco para contar como pedido da
 * pessoa. No iOS, o foco de um toque só chega no fim do toque.
 */
const FOCUS_INTENT_MS = 1000;

const root = useTemplateRef<HTMLElement>("root");
const input = useTemplateRef<HTMLInputElement>("input");
const listbox = useTemplateRef<HTMLElement>("listbox");
const listboxId = `${props.inputId}-listbox`;
const optionId = (index: number) => `${props.inputId}-option-${index}`;

const open = ref(false);
/** Opção destacada pelo teclado ou pelo mouse (-1 = nenhuma). */
const active = ref(-1);
/** Altura máxima medida (px); `null` até medir, quando valem as classes. */
const maxHeight = ref<number | null>(null);

const hasTerm = computed(() => query.value.trim().length >= props.minLength);
const canAdd = (result: SearchResult) => !props.full && !props.isAdded(result.id);
/** Item da lista (pode remover) ou que ainda cabe nela (pode adicionar). */
const canToggle = (result: SearchResult) =>
  props.isAdded(result.id) || canAdd(result);
const statusOf = (result: SearchResult) =>
  props.isAdded(result.id) ? "Remover" : props.full ? "Lista cheia" : "Adicionar";

const isMobile = () => window.matchMedia("(max-width: 639px)").matches;

// --- Abrir e fechar ---------------------------------------------------------

// Digitar abre; limpar (ou ficar abaixo do mínimo) fecha.
watch(query, () => {
  open.value = hasTerm.value;
});

/** Ligado só enquanto o foco volta ao campo pelo botão ✕ (não reabre). */
let returningFocus = false;
let focusScrollTimer: ReturnType<typeof setTimeout> | undefined;
/** Quando a pessoa tocou no campo ou no rótulo, ou apertou Tab. */
let focusIntentAt = 0;

function markFocusIntent() {
  focusIntentAt = performance.now();
}
function onRootPointerDown(event: PointerEvent) {
  if ((event.target as Element).closest("input, label")) markFocusIntent();
}
function onDocumentKeydown(event: KeyboardEvent) {
  if (event.key === "Tab") markFocusIntent();
}

function onFocus() {
  // Só um foco pedido pela pessoa abre o dropdown e rola a página. Focos que o
  // navegador dispara sozinho (no iOS, ao ajustar a página com o campo focado)
  // são ignorados.
  const requested = performance.now() - focusIntentAt < FOCUS_INTENT_MS;
  focusIntentAt = 0;
  if (returningFocus || !requested) return;
  if (hasTerm.value) open.value = true;
  // No celular, sobe o campo para perto do topo (abaixo da navbar, pelo
  // scroll-margin), deixando espaço para os resultados acima do teclado.
  if (isMobile()) {
    clearTimeout(focusScrollTimer);
    focusScrollTimer = setTimeout(
      () => input.value?.scrollIntoView({ block: "start", behavior: "smooth" }),
      FOCUS_SCROLL_DELAY_MS,
    );
  }
}

function close() {
  open.value = false;
  active.value = -1;
}

/** Botão ✕: fecha e devolve o foco ao campo, sem reabrir. */
function closeAndFocus() {
  close();
  returningFocus = true;
  input.value?.focus(); // o evento de foco roda aqui, de forma síncrona
  returningFocus = false;
}

/** Fecha e tira o foco do campo (no celular, o teclado fecha junto). */
function dismiss() {
  close();
  input.value?.blur();
}

/** Adiciona o item ou, se ele já está na lista, remove. */
async function toggle(result: SearchResult) {
  if (props.isAdded(result.id)) {
    emit("remove", result.id);
    return;
  }
  if (!canAdd(result)) return;
  emit("add", result);
  // O dropdown continua aberto para adicionar vários seguidos, até a lista encher.
  await nextTick();
  if (props.full) dismiss();
}

// --- Destaque e rolagem da lista -------------------------------------------

/** Pula a rolagem até a opção destacada (destaque automático, não do teclado). */
let skipActiveScroll = false;

/** Lista no topo e destaque no primeiro item que dá para adicionar. */
function resetList() {
  if (listbox.value) listbox.value.scrollTop = 0;
  const first = props.results.findIndex(canAdd);
  if (first !== active.value) {
    skipActiveScroll = true;
    active.value = first;
  }
}

watch(
  () => props.results,
  async () => {
    await nextTick();
    if (open.value) resetList();
    else active.value = -1;
  },
);

// Mantém a opção destacada pelo teclado visível na rolagem interna.
watch(active, async (index) => {
  if (skipActiveScroll) {
    skipActiveScroll = false;
    return;
  }
  if (index < 0) return;
  await nextTick();
  listbox.value
    ?.querySelector(`#${CSS.escape(optionId(index))}`)
    ?.scrollIntoView({ block: "nearest" });
});

function moveActive(step: number) {
  const count = props.results.length;
  if (!count) return;
  active.value =
    active.value < 0
      ? step > 0
        ? 0
        : count - 1
      : (active.value + step + count) % count;
}

function onKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp":
      event.preventDefault();
      if (!open.value) {
        if (hasTerm.value) open.value = true;
        return;
      }
      moveActive(event.key === "ArrowDown" ? 1 : -1);
      break;
    case "Enter": {
      const result = props.results[active.value];
      if (open.value && result) {
        event.preventDefault();
        toggle(result);
      }
      break;
    }
    case "Escape":
      if (open.value) {
        event.preventDefault();
        close();
      }
      break;
  }
}

// --- Altura pelo espaço visível --------------------------------------------

/**
 * Altura máxima = espaço entre o campo e o fim da área visível. Usa o
 * visualViewport, que desconta o teclado do celular quando ele está aberto.
 */
function updateMaxHeight() {
  const field = input.value;
  if (!field) return;
  const rect = field.getBoundingClientRect();
  const viewport = window.visualViewport;
  const viewportBottom = viewport
    ? viewport.offsetTop + viewport.height
    : window.innerHeight;
  const available = viewportBottom - rect.bottom - GAP - BOTTOM_MARGIN;
  const cap = isMobile() ? Infinity : DESKTOP_MAX_HEIGHT;
  maxHeight.value = Math.round(Math.max(MIN_HEIGHT, Math.min(cap, available)));
}

/** Recalcula a altura enquanto aberto: rolagem, redimensionamento e teclado. */
function listenViewport(on: boolean) {
  const viewport = window.visualViewport;
  if (on) {
    window.addEventListener("resize", updateMaxHeight);
    window.addEventListener("scroll", updateMaxHeight, { passive: true });
    viewport?.addEventListener("resize", updateMaxHeight);
    viewport?.addEventListener("scroll", updateMaxHeight);
  } else {
    window.removeEventListener("resize", updateMaxHeight);
    window.removeEventListener("scroll", updateMaxHeight);
    viewport?.removeEventListener("resize", updateMaxHeight);
    viewport?.removeEventListener("scroll", updateMaxHeight);
  }
}

watch(open, async (isOpen) => {
  listenViewport(isOpen);
  if (!isOpen) return;
  await nextTick();
  updateMaxHeight();
  resetList();
});

// --- Clique fora ------------------------------------------------------------

/**
 * Toque fora fecha e tira o foco do campo. No iOS, tocar num botão não move o
 * foco: sem o blur, o campo continuaria focado e o Safari rolaria até ele a
 * cada mudança de layout (ex.: trocar o formato do card).
 */
function onDocumentPointerDown(event: PointerEvent) {
  if (root.value?.contains(event.target as Node)) return;
  if (open.value || document.activeElement === input.value) dismiss();
}
onMounted(() => {
  document.addEventListener("pointerdown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeydown);
  listenViewport(false);
  clearTimeout(focusScrollTimer);
});
</script>

<template>
  <div ref="root" class="relative" @pointerdown="onRootPointerDown">
    <label :for="inputId" class="mb-2 block text-sm font-semibold text-zinc-400">
      {{ label }}
    </label>
    <!-- scroll-mt-20: ao rolar até o campo, ele fica abaixo da navbar fixa -->
    <input
      :id="inputId"
      ref="input"
      v-model="query"
      type="search"
      role="combobox"
      autocomplete="off"
      enterkeyhint="search"
      aria-autocomplete="list"
      :aria-expanded="open"
      :aria-controls="listboxId"
      :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
      :placeholder="placeholder"
      class="w-full scroll-mt-20 rounded-xl bg-zinc-900 px-4 py-3 outline-none ring-1 ring-zinc-800 placeholder:text-zinc-500 focus:ring-green-500"
      @focus="onFocus"
      @keydown="onKeydown"
    />

    <!-- Dropdown sobreposto: não empurra o resto da página -->
    <div
      v-show="open"
      class="absolute inset-x-0 top-full z-30 mt-2 flex max-h-[50vh] flex-col overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl shadow-black/60 sm:max-h-80"
      :style="maxHeight ? { maxHeight: `${maxHeight}px` } : undefined"
    >
      <div
        class="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-800 px-3 py-2"
      >
        <p class="text-xs text-zinc-400" role="status" aria-live="polite">
          <template v-if="searching">Buscando...</template>
          <span v-else-if="error" class="text-red-400">{{ error }}</span>
          <template v-else-if="!results.length">Nenhum resultado.</template>
          <template v-else>
            {{ results.length }} resultados ·
            <span class="text-zinc-500">↑ ↓ para escolher, Enter para adicionar</span>
          </template>
        </p>
        <button
          type="button"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-white"
          aria-label="Fechar resultados"
          @click="closeAndFocus"
        >
          ✕
        </button>
      </div>

      <ul
        :id="listboxId"
        ref="listbox"
        role="listbox"
        aria-label="Resultados da busca"
        class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
      >
        <li
          v-for="(result, i) in results"
          :id="optionId(i)"
          :key="result.id"
          role="option"
          :aria-selected="i === active"
          :aria-disabled="!canToggle(result)"
          class="flex cursor-pointer items-center gap-3 rounded-lg p-2"
          :class="[
            i === active ? 'bg-zinc-800' : '',
            canToggle(result) ? '' : 'cursor-default opacity-60',
          ]"
          @mousedown.prevent
          @mouseenter="active = i"
          @click="toggle(result)"
        >
          <img
            v-if="result.image"
            :src="result.image"
            alt=""
            width="44"
            height="44"
            class="h-11 w-11 shrink-0 object-cover"
            :class="type === 'artist' ? 'rounded-full' : 'rounded-md'"
          />
          <div v-else class="h-11 w-11 shrink-0 rounded-md bg-zinc-800" />
          <div class="min-w-0 flex-1">
            <p class="truncate font-semibold">{{ result.name }}</p>
            <p v-if="result.subtitle" class="truncate text-sm text-zinc-400">
              {{ result.subtitle }}
            </p>
            <!-- Artistas: fãs no Deezer, para diferenciar nomes iguais -->
            <p
              v-else-if="result.fans !== undefined"
              class="truncate text-sm text-zinc-400"
            >
              {{ formatFans(result.fans) }}
            </p>
          </div>
          <span
            class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
            :class="
              isAdded(result.id)
                ? 'border border-zinc-600 text-zinc-200'
                : full
                  ? 'text-zinc-500'
                  : 'bg-green-500 text-black'
            "
          >
            {{ statusOf(result) }}
          </span>
        </li>
      </ul>
    </div>
  </div>
</template>
