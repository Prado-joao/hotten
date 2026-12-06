<script setup lang="ts">
/**
 * Imagem (capa, foto, avatar) com reserva: sem `src` ou se a imagem não
 * carregar, mostra um bloco na cor de superfície elevada, sem ícone de imagem
 * quebrada. Tamanho e cantos vêm da classe passada ao componente, que vale
 * para a imagem e para a reserva. O slot preenche a reserva (ex.: inicial do
 * nome no avatar).
 */
defineOptions({ inheritAttrs: false });

const props = defineProps<{
  src?: string;
  alt?: string;
  width?: number | string;
  height?: number | string;
  /** Necessário nos cards exportados como imagem (html-to-image) */
  crossorigin?: boolean;
  /** Classes extras só da reserva */
  fallbackClass?: string;
}>();

const failed = ref(false);
watch(
  () => props.src,
  () => (failed.value = false),
);
</script>

<template>
  <img
    v-if="src && !failed"
    v-bind="$attrs"
    :src="src"
    :alt="alt ?? ''"
    :width="width"
    :height="height"
    :crossorigin="crossorigin ? 'anonymous' : undefined"
    class="shrink-0 object-cover"
    @error="failed = true"
  />
  <div v-else v-bind="$attrs" class="shrink-0 bg-raised" :class="fallbackClass">
    <slot />
  </div>
</template>
