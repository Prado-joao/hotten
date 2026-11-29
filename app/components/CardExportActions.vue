<script setup lang="ts">
import type { CardExport } from "~/composables/use-card-export";

defineProps<{
  exporter: CardExport;
  disabled?: boolean;
}>();
</script>

<template>
  <div class="flex flex-col gap-3">
    <button
      type="button"
      class="hotten-button hotten-button--primary px-6 py-3"
      :disabled="disabled || exporter.generating.value"
      @click="exporter.download"
    >
      {{ exporter.generating.value ? "Gerando imagem..." : "Baixar imagem" }}
    </button>
    <button
      v-if="exporter.canNativeShare.value"
      type="button"
      class="hotten-button hotten-button--secondary px-6 py-3 disabled:cursor-not-allowed disabled:opacity-60"
      :disabled="disabled || exporter.generating.value"
      @click="exporter.share"
    >
      Compartilhar
    </button>
    <p v-if="exporter.message.value" class="text-center text-sm text-zinc-400">
      {{ exporter.message.value }}
    </p>
  </div>
</template>
