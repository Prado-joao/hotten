<script setup lang="ts">
defineProps<{
  rank: number;
  title: string;
  subtitle?: string;
  detail?: string;
  image?: string;
  url?: string;
  /** Imagem redonda (artistas) em vez de quadrada (músicas e álbuns) */
  roundImage?: boolean;
}>();
</script>

<template>
  <!-- Altura fixa (h-20) e textos truncados: todos os cards ficam do mesmo tamanho -->
  <a
    :href="url"
    target="_blank"
    rel="noopener"
    class="flex h-20 items-center gap-4 overflow-hidden rounded-xl bg-zinc-900 px-3 hover:bg-zinc-800"
  >
    <span
      class="w-6 shrink-0 text-right font-bold"
      :class="rank === 1 ? 'hotten-rank-first rounded-full' : 'hotten-text-violet'"
    >
      {{ rank }}
    </span>

    <img
      v-if="image"
      :src="image"
      :alt="title"
      class="h-14 w-14 shrink-0 object-cover"
      :class="roundImage ? 'rounded-full' : 'rounded-md'"
    />
    <div v-else class="h-14 w-14 shrink-0 rounded-md bg-zinc-800" />

    <div class="min-w-0 flex-1 leading-tight">
      <p class="truncate font-semibold" :title="title">{{ title }}</p>
      <p v-if="subtitle" class="truncate text-sm text-zinc-400" :title="subtitle">
        {{ subtitle }}
      </p>
      <p v-if="detail" class="truncate text-xs text-zinc-500">{{ detail }}</p>
    </div>
  </a>
</template>
