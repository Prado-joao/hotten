<script setup lang="ts">
/**
 * Estados dos dados da retrospectiva: carregando, erro ou o conteúdo (slot).
 * Usado na retrospectiva e na tela de compartilhamento.
 */
defineProps<{ loading: boolean; error: boolean }>();
</script>

<template>
  <p v-if="loading" class="text-center text-muted">Carregando sua retrospectiva...</p>
  <p v-else-if="error" class="hotten-error text-center">
    Não foi possível carregar seus dados.
  </p>
  <slot v-else />
</template>
