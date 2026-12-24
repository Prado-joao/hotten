<script setup lang="ts">
// Logado vai direto para a retrospectiva; deslogado vê a apresentação.
const { loggedIn } = useUserSession();
</script>

<template>
  <Recap v-if="loggedIn" />
  <LandingPage v-else />
</template>
