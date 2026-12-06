<script setup lang="ts">
const { loggedIn } = useUserSession();
</script>

<template>
  <!-- Logado vai direto para a retrospectiva; deslogado vê a apresentação. -->
  <Recap v-if="loggedIn" />
  <LandingPage v-else />
</template>
