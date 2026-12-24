<script setup lang="ts">
useSeoMeta({ title: HOME_TITLE, description: HOME_DESCRIPTION });

// Logado vai direto para a retrospectiva; deslogado (ou com o Spotify
// desligado) vê a apresentação.
const { loggedIn } = useUserSession();
const showRecap = computed(() => SPOTIFY_ENABLED && loggedIn.value);
</script>

<template>
  <Recap v-if="showRecap" />
  <LandingPage v-else />
</template>
