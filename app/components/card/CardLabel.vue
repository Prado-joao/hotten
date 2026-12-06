<script setup lang="ts">
/** Rótulo de seção dos cards ("Top artistas", "Nº 1"); o tamanho vem da classe. */
withDefaults(defineProps<{ as?: string }>(), { as: "h2" });
</script>

<template>
  <component :is="as" class="font-bold uppercase tracking-widest hotten-text-violet">
    <slot />
  </component>
</template>
