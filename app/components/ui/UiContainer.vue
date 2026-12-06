<script setup lang="ts">
/**
 * Container padrão das páginas: a navbar e o conteúdo usam o mesmo, para tudo
 * começar na mesma linha vertical do logo.
 */
withDefaults(defineProps<{ as?: string }>(), { as: "div" });
</script>

<template>
  <component :is="as" class="mx-auto w-full max-w-7xl px-6 md:px-8">
    <slot />
  </component>
</template>
