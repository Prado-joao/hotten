<script setup lang="ts">
import type { RankItem } from "./RankList.vue";

const { demo, user, data, status, refreshing, refreshError, refresh } =
  await useRecapData();

const range = ref<TopRange>("short_term");
const current = computed(() => data.value?.[range.value]);
const shareLink = demo ? "/demo/compartilhar" : "/compartilhar";
const updatedLabel = useUpdatedLabel(() => data.value?.fetchedAt);

const albumDetail = (trackCount: number, bestPosition?: number) =>
  `${trackCount} ${trackCount === 1 ? "música" : "músicas"} no top 50${
    bestPosition ? ` · melhor #${bestPosition}` : ""
  }`;

// As três colunas do período escolhido, no formato do RankList.
const lists = computed<{ title: string; round?: boolean; items: RankItem[] }[]>(() => {
  const top = current.value;
  if (!top) return [];
  return [
    {
      title: "Top artistas",
      round: true,
      items: top.artists.map((a, i) => ({
        key: a.name + i,
        title: a.name,
        image: a.image,
        url: a.url,
      })),
    },
    {
      title: "Top músicas",
      items: top.tracks.map((t, i) => ({
        key: t.name + i,
        title: t.name,
        subtitle: t.artists,
        image: t.image,
        url: t.url,
      })),
    },
    {
      title: "Top álbuns",
      items: top.albums.map((a, i) => ({
        key: a.name + i,
        title: a.name,
        subtitle: a.artists,
        detail: albumDetail(a.trackCount, a.bestPosition),
        image: a.image,
        url: a.url,
      })),
    },
  ];
});
</script>

<template>
  <UiContainer as="section" class="py-10">
    <UiPageHeader
      title="Sua retrospectiva"
      :description="user ? `Olá, ${user.name}! Estes são os seus mais ouvidos.` : undefined"
    >
      <template #actions>
        <UiButton :to="shareLink" class="shrink-0">Compartilhar card</UiButton>
      </template>
    </UiPageHeader>

    <UiTabs v-model="range" :options="PERIODS" label="Período" class="mx-auto" />

    <div
      class="mb-8 mt-3 flex min-h-5 items-center justify-center gap-2 text-xs text-subtle"
    >
      <span v-if="demo">Dados de exemplo</span>
      <template v-else-if="data">
        <span v-if="updatedLabel">{{ updatedLabel }}</span>
        <span v-if="updatedLabel" aria-hidden="true">·</span>
        <button
          type="button"
          class="underline-offset-2 hover:text-fg hover:underline disabled:cursor-wait disabled:no-underline disabled:hover:text-subtle"
          :disabled="refreshing"
          @click="refresh"
        >
          {{ refreshing ? "Atualizando..." : "Atualizar" }}
        </button>
        <span v-if="refreshError" class="hotten-error">
          Não foi possível atualizar.
        </span>
      </template>
    </div>

    <RecapDataState :loading="!data && status === 'pending'" :error="!data">
      <div v-if="current" class="grid gap-10 md:grid-cols-3">
        <RankList
          v-for="list in lists"
          :key="list.title"
          :title="list.title"
          :items="list.items"
          :round-image="list.round"
        />
      </div>
    </RecapDataState>
  </UiContainer>
</template>
