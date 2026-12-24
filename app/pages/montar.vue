<script setup lang="ts">
useSeoMeta({
  title: "Monte seu card | Hotten",
  description:
    "Monte seu top 10 de artistas, músicas ou álbuns e baixe a imagem para compartilhar.",
});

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
} = builder;
const typeInfo = computed(() => cardTypeInfo(type.value));

// As abas pedem a troca; o composable confirma e pode recusar.
const typeModel = computed({
  get: () => type.value,
  set: (next: SearchType) => builder.setType(next),
});

// Aviso antes de perder a montagem (que não é salva) ao navegar para outra
// página do app. Recarregar ou fechar a aba limpa sem perguntar.
const { confirm } = useConfirmDialog();

onBeforeRouteLeave(async () => {
  const lost = builder.unsavedSummary.value;
  if (!lost) return true;
  return confirm({
    title: "Sair sem baixar o card?",
    message: `O card não fica salvo: você perde ${lost}.`,
    confirmLabel: "Sair",
    cancelLabel: "Continuar montando",
  });
});

const search = useCardSearch(type);
const { query, results, searching } = search;

// Prévia e exportação, com o mesmo fluxo da página /compartilhar.
const { size, exporter } = useCardStudio(format, {
  fileName: (size) => `hotten-${slugify(typeInfo.value.label)}-favoritos-${size.slug}.png`,
  key: () =>
    JSON.stringify([type.value, title.value, items.value.map((item) => item.id), format.value]),
  shareTitle: () => title.value,
});
</script>

<template>
  <UiContainer as="section" class="py-8">
    <UiPageHeader
      title="Monte seu card"
      :description="`Escolha o tipo, busque e organize seus ${max} favoritos. O nº 1 fica em destaque.`"
    />

    <div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
      <!-- Montagem -->
      <div class="flex min-w-0 flex-col gap-8">
        <UiField label="Tipo do card">
          <UiTabs v-model="typeModel" :options="CARD_TYPES" label="Tipo do card" />
        </UiField>

        <UiField label="Título" as="label">
          <input
            v-model="customTitle"
            type="text"
            maxlength="80"
            :placeholder="defaultTitle"
            class="hotten-input rounded-xl px-4 py-3"
          >
        </UiField>

        <!-- Busca: resultados num dropdown sobreposto -->
        <div class="flex flex-col gap-2">
          <SearchCombobox
            v-model="query"
            input-id="card-search"
            label="Buscar"
            :type="type"
            :results="results"
            :searching="searching"
            :error="search.error.value"
            :min-length="MIN_QUERY_LENGTH"
            :placeholder="typeInfo.placeholder"
            :is-added="builder.has"
            :full="isFull"
            @add="builder.add"
            @remove="builder.remove"
          />
          <p class="text-xs text-subtle">
            Busca por
            <a
              href="https://www.deezer.com"
              target="_blank"
              rel="noopener"
              class="underline underline-offset-2 hover:text-fg"
              >Deezer</a
            >
          </p>
        </div>

        <!-- Lista do card -->
        <div class="flex flex-col gap-3">
          <div class="flex items-center justify-between">
            <h2 class="text-lg font-bold">Sua lista</h2>
            <div class="flex items-center gap-3 text-sm">
              <span :class="isFull ? 'hotten-text-violet' : 'text-muted'">
                {{ count }}/{{ max }}
              </span>
              <button
                v-if="count"
                type="button"
                class="text-subtle hover:text-fg"
                @click="builder.clear()"
              >
                Limpar
              </button>
            </div>
          </div>
          <p v-if="isFull" role="status" class="-mt-1 text-sm hotten-text-violet">
            Lista cheia — remova um item para adicionar outro.
          </p>

          <p
            v-if="!count"
            class="rounded-xl border border-dashed border-line p-6 text-center text-sm text-subtle"
          >
            Busque e adicione até {{ max }} itens. O primeiro é o seu favorito.
          </p>

          <ol v-else class="flex flex-col gap-2">
            <FavoriteListItem
              v-for="(item, i) in items"
              :key="item.id"
              :item="item"
              :rank="i + 1"
              :round="type === 'artist'"
              :first="i === 0"
              :last="i === count - 1"
              @up="builder.moveUp(i)"
              @down="builder.moveDown(i)"
              @remove="builder.remove(item.id)"
            />
          </ol>
        </div>
      </div>

      <!-- Prévia e exportação -->
      <!-- min-w-0: deixa a coluna (e a prévia) encolher em telas estreitas -->
      <aside
        class="flex min-w-0 flex-col items-center gap-6 lg:sticky lg:top-24 lg:self-start"
      >
        <CardPreview ref="preview" :width="size.width" :height="size.height">
          <FavoritesCard :title="title" :type="type" :items="items" :format="format" />
        </CardPreview>

        <CardExportPanel v-model:format="format" :exporter="exporter" :disabled="!count" />
      </aside>
    </div>
  </UiContainer>
</template>
