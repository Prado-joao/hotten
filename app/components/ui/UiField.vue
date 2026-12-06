<script setup lang="ts">
/**
 * Rótulo e controle empilhados. Use `as="label"` quando o controle for um
 * campo de texto (o clique no rótulo foca o campo); para grupos como abas,
 * deixe `div` e dê ao grupo o próprio nome acessível.
 */
withDefaults(defineProps<{ label: string; as?: "div" | "label" }>(), {
  as: "div",
});
</script>

<template>
  <component :is="as" class="flex flex-col gap-2">
    <span class="text-sm font-semibold text-muted">{{ label }}</span>
    <slot />
  </component>
</template>
