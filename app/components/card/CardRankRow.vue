<script lang="ts">
/** Medidas de uma linha, em classes do Tailwind com px do tamanho real. */
export interface CardRankRowSizes {
  row: string;
  rank: string;
  thumb: string;
  title: string;
  subtitle: string;
}
</script>

<script setup lang="ts">
/** Linha numerada dos cards exportados: posição, capa, título e subtítulo. */
defineProps<{
  rank: number;
  title: string;
  subtitle?: string;
  image?: string;
  /** Capa redonda (artistas) */
  round?: boolean;
  sizes: CardRankRowSizes;
}>();
</script>

<template>
  <li class="flex items-center" :class="sizes.row">
    <span class="shrink-0 text-right font-extrabold hotten-text-violet" :class="sizes.rank">
      {{ rank }}
    </span>
    <UiThumb
      :src="image"
      crossorigin
      class="bg-raised"
      :class="[sizes.thumb, round ? 'rounded-full' : 'rounded-md']"
    />
    <div class="min-w-0">
      <p class="truncate font-bold" :class="sizes.title">{{ title }}</p>
      <p v-if="subtitle" class="truncate text-muted" :class="sizes.subtitle">
        {{ subtitle }}
      </p>
    </div>
  </li>
</template>
