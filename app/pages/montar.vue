<script setup lang="ts">
import { SHARE_FORMATS } from "~/utils/share-formats";

useHead({ title: "Monte seu card · Hotten" });

/** Espera depois da última tecla antes de buscar. */
const SEARCH_DEBOUNCE_MS = 350;
const MIN_QUERY_LENGTH = 2;

const builder = useCardBuilder();
const {
  type,
  items,
  customTitle,
  format,
  title,
  defaultTitle,
  count,
  isFull,
  max,
  loaded,
} = builder;
const typeInfo = computed(() => cardTypeInfo(type.value));

// As abas pedem a troca; o composable confirma e pode recusar.
const typeModel = computed({
  get: () => type.value,
  set: (next: SearchType) => builder.setType(next),
});

// Busca com debounce. Uma busca nova cancela a anterior.
const query = ref("");
const results = ref<SearchResult[]>([]);
const searching = ref(false);
const searchError = ref("");
let searchTimer: ReturnType<typeof setTimeout> | undefined;
let searchController: AbortController | null = null;

async function search(q: string, searchType: SearchType) {
  const controller = new AbortController();
  searchController = controller;
  try {
    const response = await $fetch<SearchResponse>("/api/search", {
      query: { q, type: searchType },
      signal: controller.signal,
    });
    results.value = response.results;
    searchError.value = "";
  } catch {
    if (controller.signal.aborted) return;
    results.value = [];
    searchError.value = "Não foi possível buscar agora. Tente de novo.";
  } finally {
    if (!controller.signal.aborted) searching.value = false;
  }
}

watch([query, type], () => {
  clearTimeout(searchTimer);
  searchController?.abort();
  const q = query.value.trim();
  if (q.length < MIN_QUERY_LENGTH) {
    results.value = [];
    searching.value = false;
    searchError.value = "";
    return;
  }
  searching.value = true;
  const searchType = type.value;
  searchTimer = setTimeout(() => search(q, searchType), SEARCH_DEBOUNCE_MS);
});

onBeforeUnmount(() => {
  clearTimeout(searchTimer);
  searchController?.abort();
});

// Prévia e exportação, com o mesmo fluxo da página /compartilhar.
const size = computed(() => SHARE_FORMATS.find((f) => f.value === format.value)!);
const preview = useTemplateRef<{ el: HTMLElement | null }>("preview");

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");

const exporter = useCardExport({
  element: () => preview.value?.el,
  width: () => size.value.width,
  height: () => size.value.height,
  fileName: () =>
    `hotten-${slug(typeInfo.value.label)}-favoritos-${size.value.slug}.png`,
  key: () =>
    JSON.stringify([
      type.value,
      title.value,
      items.value.map((item) => item.id),
      format.value,
    ]),
  shareTitle: () => title.value,
});
</script>

<template>
  <section class="mx-auto w-full max-w-6xl px-4 py-8">
    <header class="mb-8">
      <h1 class="text-3xl font-bold sm:text-4xl">Monte seu card</h1>
      <p class="mt-1 text-zinc-400">
        Escolha o tipo, busque e organize seus {{ max }} favoritos. O nº 1 fica em
        destaque.
      </p>
    </header>

    <!--
      Só renderiza depois de ler o localStorage: assim o tipo, o título, a
      lista e o formato salvos aparecem de primeira, sem piscar o estado padrão.
    -->
    <div
      v-if="!loaded"
      class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto]"
      aria-busy="true"
      aria-label="Carregando seu card"
    >
      <div class="flex flex-col gap-8">
        <div class="h-[68px] w-72 max-w-full animate-pulse rounded-xl bg-zinc-900" />
        <div class="h-[76px] animate-pulse rounded-xl bg-zinc-900" />
        <div class="h-[76px] animate-pulse rounded-xl bg-zinc-900" />
        <div class="h-40 animate-pulse rounded-xl bg-zinc-900" />
      </div>
      <div
        class="mx-auto aspect-[9/16] w-full max-w-[315px] animate-pulse rounded-xl bg-zinc-900"
      />
    </div>

    <div v-else class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
      <!-- Montagem -->
      <div class="flex min-w-0 flex-col gap-8">
        <div class="flex flex-col gap-2">
          <span class="text-sm font-semibold text-zinc-400">Tipo do card</span>
          <OptionTabs v-model="typeModel" :options="CARD_TYPES" label="Tipo do card" />
        </div>

        <label class="flex flex-col gap-2">
          <span class="text-sm font-semibold text-zinc-400">Título</span>
          <input
            v-model="customTitle"
            type="text"
            maxlength="80"
            :placeholder="defaultTitle"
            class="hotten-input rounded-xl px-4 py-3"
          />
        </label>

        <!-- Busca: resultados num dropdown sobreposto -->
        <div class="flex flex-col gap-2">
          <SearchCombobox
            v-model="query"
            input-id="card-search"
            label="Buscar"
            :type="type"
            :results="results"
            :searching="searching"
            :error="searchError"
            :min-length="MIN_QUERY_LENGTH"
            :placeholder="typeInfo.placeholder"
            :is-added="builder.has"
            :full="isFull"
            @add="builder.add"
            @remove="builder.remove"
          />
          <p class="text-xs text-zinc-500">
            Busca por
            <a
              href="https://www.deezer.com"
              target="_blank"
              rel="noopener"
              class="underline underline-offset-2 hover:text-white"
              >Deezer</a
            >
          </p>
        </div>

        <!-- Lista do card -->
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold">Sua lista</h2>
            <div class="flex items-center gap-3 text-sm">
              <span :class="isFull ? 'hotten-text-violet' : 'text-zinc-400'">
                {{ count }}/{{ max }}
              </span>
              <button
                v-if="count"
                type="button"
                class="text-zinc-500 hover:text-white"
                @click="builder.clear()"
              >
                Limpar
              </button>
            </div>
          </div>
          <p v-if="isFull" role="status" class="-mt-1 text-sm hotten-text-violet">
            Lista cheia — remova um item para adicionar outro.
          </p>

          <p v-if="!count" class="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-sm text-zinc-500">
            Busque e adicione até {{ max }} itens. O primeiro é o seu favorito.
          </p>

          <ol v-else class="flex flex-col gap-2">
            <li
              v-for="(item, i) in items"
              :key="item.id"
              class="flex items-center gap-3 rounded-xl bg-zinc-900 p-2"
            >
              <span class="w-6 shrink-0 text-right font-bold hotten-text-violet">
                {{ i + 1 }}
              </span>
              <img
                v-if="item.image"
                :src="item.image"
                alt=""
                width="40"
                height="40"
                class="h-10 w-10 shrink-0 object-cover"
                :class="type === 'artist' ? 'rounded-full' : 'rounded-md'"
              />
              <div class="min-w-0 flex-1">
                <p class="truncate font-semibold" :title="item.name">{{ item.name }}</p>
                <p v-if="item.subtitle" class="truncate text-sm text-zinc-400">
                  {{ item.subtitle }}
                </p>
              </div>
              <div class="flex shrink-0 gap-1">
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
                  :disabled="i === 0"
                  :aria-label="`Subir ${item.name}`"
                  @click="builder.moveUp(i)"
                >
                  <Icon name="lucide:arrow-up" class="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-800 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent"
                  :disabled="i === count - 1"
                  :aria-label="`Descer ${item.name}`"
                  @click="builder.moveDown(i)"
                >
                  <Icon name="lucide:arrow-down" class="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  class="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-800 hotten-error"
                  :aria-label="`Remover ${item.name}`"
                  @click="builder.remove(item.id)"
                >
                  <Icon name="lucide:x" class="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          </ol>
        </div>
      </div>

      <!-- Prévia e exportação -->
      <!-- min-w-0: deixa a coluna (e a prévia) encolher em telas estreitas -->
      <aside
        class="flex min-w-0 flex-col items-center gap-6 lg:sticky lg:top-24 lg:self-start"
      >
        <CardPreview ref="preview" :width="size.width" :height="size.height">
          <FavoritesCard
            :title="title"
            :type="type"
            :items="items"
            :format="format"
          />
        </CardPreview>

        <div class="flex w-full max-w-xs flex-col gap-6">
          <div class="flex flex-col gap-2">
            <span class="text-sm font-semibold text-zinc-400">Formato</span>
            <OptionTabs v-model="format" :options="SHARE_FORMATS" label="Formato" />
          </div>
          <CardExportActions :exporter="exporter" :disabled="!count" />
        </div>
      </aside>
    </div>
  </section>
</template>
