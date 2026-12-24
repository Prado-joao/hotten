<script setup lang="ts">
import type { ShareFormat } from "~/utils/share-formats";

const props = defineProps<{
  title: string;
  type: SearchType;
  items: readonly SearchResult[];
  format: ShareFormat;
}>();

const first = computed(() => props.items[0]);
const rest = computed(() => props.items.slice(1));
const round = computed(() => props.type === "artist");

// Medidas em px do tamanho real, escritas por extenso para o Tailwind.
// Stories: os 240px do topo ficam só com o fundo, porque o Instagram cobre essa
// área com a foto, o nome e os botões. Se o título de duas linhas não deixar a
// lista caber, só a capa do nº 1 encolhe, de 400px até no mínimo 340px.
const c = computed(() =>
  props.format === "story"
    ? {
        root: "px-[80px] pb-[90px] pt-[240px] gap-[40px]",
        title: "text-center text-[64px]",
        body: "flex flex-col gap-[48px]",
        highlight: "flex h-[400px] min-h-[340px] items-center gap-[40px]",
        highlightImage: "aspect-square h-full",
        highlightLabel: "text-[30px]",
        highlightName: "text-[56px]",
        highlightSubtitle: "text-[34px]",
        list: "shrink-0 gap-[14px]",
        row: {
          // O texto ocupa o resto da linha: com a largura justa, o PNG corta nomes
          // que cabem ("Djav…").
          row: "gap-[24px] [&>:last-child]:grow",
          rank: "w-[56px] text-[40px]",
          thumb: "h-[88px] w-[88px]",
          title: "text-[38px]",
          subtitle: "text-[28px]",
        },
        empty: "text-[40px]",
      }
    : {
        root: "p-[64px] gap-[32px]",
        title: "text-[44px]",
        body: "grid grid-cols-[360px_1fr] items-start gap-[48px]",
        highlight: "flex flex-col gap-[24px]",
        highlightImage: "h-[360px] w-[360px]",
        highlightLabel: "text-[24px]",
        highlightName: "text-[40px]",
        highlightSubtitle: "text-[26px]",
        list: "gap-[10px]",
        row: {
          row: "gap-[16px]",
          rank: "w-[36px] text-[28px]",
          thumb: "h-[64px] w-[64px]",
          title: "text-[26px]",
          subtitle: "text-[20px]",
        },
        empty: "text-[32px]",
      },
);
</script>

<template>
  <CardFrame :format="format" footer-label="Monte o seu" :class="c.root">
    <h2 class="line-clamp-2 font-extrabold tracking-tight" :class="c.title">
      {{ title }}
    </h2>

    <div v-if="first" class="min-h-0 flex-1" :class="c.body">
      <!-- Nº 1 em destaque -->
      <div class="min-w-0" :class="c.highlight">
        <UiThumb
          :src="first.image"
          crossorigin
          class="bg-raised shadow-2xl ring-4 ring-[var(--hotten-violet)]"
          :class="[c.highlightImage, round ? 'rounded-full' : 'rounded-2xl']"
        />
        <div class="min-w-0">
          <CardLabel as="p" :class="c.highlightLabel">Nº 1</CardLabel>
          <p class="mt-[8px] line-clamp-3 font-extrabold" :class="c.highlightName">
            {{ first.name }}
          </p>
          <p
            v-if="first.subtitle"
            class="mt-[8px] truncate text-muted"
            :class="c.highlightSubtitle"
          >
            {{ first.subtitle }}
          </p>
        </div>
      </div>

      <!-- Demais itens -->
      <ol v-if="rest.length" class="flex min-w-0 flex-col" :class="c.list">
        <CardRankRow
          v-for="(item, i) in rest"
          :key="item.id"
          :rank="i + 2"
          :title="item.name"
          :subtitle="item.subtitle"
          :image="item.image"
          :round="round"
          :sizes="c.row"
        />
      </ol>
    </div>

    <p
      v-else
      class="flex flex-1 items-center justify-center text-center text-subtle"
      :class="c.empty"
    >
      Adicione itens para montar seu card
    </p>
  </CardFrame>
</template>
