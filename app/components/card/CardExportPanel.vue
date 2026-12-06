<script setup lang="ts">
import type { CardExport } from "~/composables/use-card-export";
import { SHARE_FORMATS, getShareFormat, type ShareFormat } from "~/utils/share-formats";

/**
 * Coluna de opções ao lado da prévia: campos extras (slot), formato, baixar e
 * compartilhar. Usada no /montar e no /compartilhar.
 */
const props = defineProps<{
  exporter: CardExport;
  disabled?: boolean;
  /** Mostra o tamanho da imagem (ex.: "1080 × 1920 px") abaixo do formato */
  showSize?: boolean;
}>();

const format = defineModel<ShareFormat>("format", { required: true });
const size = computed(() => getShareFormat(format.value));
const busy = computed(() => props.disabled || props.exporter.generating.value);
</script>

<template>
  <div class="flex w-full max-w-xs flex-col gap-6">
    <slot />

    <UiField label="Formato">
      <UiTabs v-model="format" :options="SHARE_FORMATS" label="Formato" />
      <span v-if="showSize" class="text-xs text-subtle">
        {{ size.width }} × {{ size.height }} px
      </span>
    </UiField>

    <div class="flex flex-col gap-3">
      <UiButton size="lg" :disabled="busy" @click="exporter.download">
        {{ exporter.generating.value ? "Gerando imagem..." : "Baixar imagem" }}
      </UiButton>
      <UiButton
        v-if="exporter.canNativeShare.value"
        variant="secondary"
        size="lg"
        :disabled="busy"
        @click="exporter.share"
      >
        Compartilhar
      </UiButton>
      <p v-if="exporter.message.value" class="text-center text-sm text-muted">
        {{ exporter.message.value }}
      </p>
    </div>
  </div>
</template>
