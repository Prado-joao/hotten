<script setup lang="ts">
/**
 * Cabeçalho de página: título, descrição opcional e, no slot `actions`, ações
 * que ficam ao lado do título a partir de `sm` (centralizadas no celular).
 */
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <header
    class="mb-8"
    :class="
      $slots.actions &&
      'flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left'
    "
  >
    <div>
      <h1 class="text-3xl font-bold sm:text-4xl">{{ title }}</h1>
      <p v-if="description" class="mt-1 text-muted">{{ description }}</p>
    </div>
    <slot name="actions" />
  </header>
</template>
