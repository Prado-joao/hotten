<script setup lang="ts">
// "Entrar com Spotify": navegação completa para /auth/spotify (rota do
// servidor que inicia o OAuth). Aceita as props do UiButton (size, block); o
// slot troca o texto (ex.: versão curta na navbar).
</script>

<template>
  <UiButton to="/auth/spotify" external>
    <slot>Entrar com Spotify</slot>
  </UiButton>
</template>
