<script setup lang="ts">
/** Seção da apresentação: divisor no topo e título centralizado. */
defineProps<{ title: string }>();
</script>

<template>
  <section class="border-t border-line py-16">
    <h2 class="text-center text-3xl font-bold">{{ title }}</h2>
    <slot />
  </section>
</template>
