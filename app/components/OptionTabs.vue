<script setup lang="ts" generic="T extends string">
defineProps<{
  options: { value: T; label: string }[];
  /** Nome acessível do grupo de abas */
  label?: string;
}>();

const model = defineModel<T>({ required: true });

function accentClass(value: string) {
  if (value === "short_term") return "hotten-tab--violet";
  if (value === "medium_term") return "hotten-tab--magenta";
  if (value === "long_term") return "hotten-tab--orange";
  return "hotten-tab--primary";
}
</script>

<template>
  <div
    role="tablist"
    :aria-label="label"
    class="hotten-tabs w-fit"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="tab"
      :aria-selected="model === option.value"
      class="hotten-tab text-sm font-semibold transition-colors"
      :class="model === option.value ? accentClass(option.value) : ''"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
