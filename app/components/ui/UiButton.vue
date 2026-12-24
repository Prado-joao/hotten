<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";

/**
 * Botão da identidade visual. Com `to` vira link (NuxtLink); `external` faz
 * navegação completa, para rotas do servidor como /auth/spotify.
 */
const props = withDefaults(
  defineProps<{
    variant?: "primary" | "secondary" | "text";
    size?: "sm" | "md" | "lg";
    to?: RouteLocationRaw;
    external?: boolean;
    /** Largura total no celular e automática a partir de `sm` */
    block?: boolean;
    type?: "button" | "submit";
    disabled?: boolean;
  }>(),
  { variant: "primary", size: "md", to: undefined, type: "button" },
);

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-2.5",
  lg: "px-6 py-3",
} as const;

const classes = computed(() => [
  "hotten-button text-center",
  `hotten-button--${props.variant}`,
  SIZES[props.size],
  props.block && "w-full sm:w-auto",
]);
</script>

<template>
  <NuxtLink v-if="to" :to="to" :external="external" :class="classes">
    <slot />
  </NuxtLink>
  <button v-else :type="type" :disabled="disabled" :class="classes">
    <slot />
  </button>
</template>
