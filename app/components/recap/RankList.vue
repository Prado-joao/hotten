<script lang="ts">
/** Um item do ranking, com os campos que o RankCard mostra. */
export interface RankItem {
  key: string;
  title: string;
  subtitle?: string;
  detail?: string;
  image?: string;
  url?: string;
}
</script>

<script setup lang="ts">
/** Coluna de ranking da retrospectiva: título e lista numerada de RankCard. */
defineProps<{
  title: string;
  items: RankItem[];
  /** Imagens redondas (artistas) */
  roundImage?: boolean;
}>();
</script>

<template>
  <div class="min-w-0">
    <h2 class="mb-4 text-2xl font-bold">{{ title }}</h2>
    <ol class="space-y-3">
      <li v-for="(item, i) in items" :key="item.key">
        <RankCard
          :rank="i + 1"
          :title="item.title"
          :subtitle="item.subtitle"
          :detail="item.detail"
          :image="item.image"
          :url="item.url"
          :round-image="roundImage"
        />
      </li>
    </ol>
  </div>
</template>
