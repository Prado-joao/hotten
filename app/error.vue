<script setup lang="ts">
import type { NuxtError } from "#app";

// Substitui o app.vue quando uma página não existe ou quebra.
const props = defineProps<{ error: NuxtError }>();

const content = computed(() =>
  props.error.statusCode === 404
    ? {
        title: "Página não encontrada",
        text: "O endereço pode estar errado ou a página não existe mais.",
      }
    : {
        title: "Algo deu errado",
        text: "Tivemos um problema ao abrir esta página. Tente de novo em instantes.",
      },
);

useSeoMeta({
  title: () => `${content.value.title} | Hotten`,
  description: () => content.value.text,
});

// Limpa o erro antes de navegar: só trocar de rota não basta se o erro
// aconteceu na própria página inicial.
const goHome = () => clearError({ redirect: "/" });
</script>

<template>
  <NuxtLayout>
    <UiContainer
      as="section"
      class="flex flex-col items-center py-24 text-center md:py-32"
    >
      <p class="hotten-text-violet text-sm font-semibold">Erro {{ error.statusCode }}</p>
      <h1 class="mt-3 text-3xl font-bold sm:text-4xl">{{ content.title }}</h1>
      <p class="mt-3 text-muted">{{ content.text }}</p>
      <UiButton class="mt-8" size="lg" @click="goHome">Voltar ao início</UiButton>
    </UiContainer>
  </NuxtLayout>
</template>
