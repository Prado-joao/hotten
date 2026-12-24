<script setup lang="ts">
definePageMeta({ middleware: "auth" });
useSeoMeta({
  title: "Compartilhar | Hotten",
  description:
    "Gere o card da sua retrospectiva musical e baixe a imagem para compartilhar.",
});
</script>

<template>
  <ShareStudio />
</template>
