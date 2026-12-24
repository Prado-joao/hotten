<script setup lang="ts">
/**
 * Botão redondo só com ícone. `label` vira o aria-label (obrigatório, porque
 * não há texto visível). O slot substitui o ícone, se precisar de mais de um.
 */
const props = withDefaults(
  defineProps<{
    label: string;
    icon?: string;
    size?: "sm" | "md" | "lg";
    tone?: "default" | "danger";
    disabled?: boolean;
  }>(),
  { icon: undefined, size: "md", tone: "default" },
);

const SIZES = { sm: "h-7 w-7", md: "h-8 w-8", lg: "h-9 w-9" } as const;
const TONES = {
  default: "text-muted hover:text-fg",
  danger: "hotten-error",
} as const;

const classes = computed(() => [SIZES[props.size], TONES[props.tone]]);
</script>

<template>
  <button
    type="button"
    class="flex shrink-0 items-center justify-center rounded-full transition-colors hover:bg-raised focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-violet disabled:opacity-30 disabled:hover:bg-transparent"
    :class="classes"
    :aria-label="label"
    :disabled="disabled"
  >
    <slot>
      <Icon v-if="icon" :name="icon" class="h-4 w-4" aria-hidden="true" />
    </slot>
  </button>
</template>
