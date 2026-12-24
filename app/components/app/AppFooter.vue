<script setup lang="ts">
const sources = SPOTIFY_ENABLED ? "Spotify e Deezer" : "Deezer";
</script>

<template>
  <footer class="px-4 py-6 text-center text-sm text-muted">
    <p>
      Feito por
      <a
        href="https://github.com/Prado-joao"
        target="_blank"
        rel="noopener"
        class="text-fg transition-colors hover:text-brand-magenta-text"
      >
        João Prado
      </a>
    </p>
    <p class="mt-1 text-xs">Dados de música fornecidos por {{ sources }}.</p>
  </footer>
</template>
