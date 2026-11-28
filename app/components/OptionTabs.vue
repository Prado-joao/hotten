<script setup lang="ts" generic="T extends string">
defineProps<{
  options: { value: T; label: string }[];
  /** Nome acessível do grupo de abas */
  label?: string;
}>();

const model = defineModel<T>({ required: true });
</script>

<template>
  <div
    role="tablist"
    :aria-label="label"
    class="flex w-fit gap-1 rounded-full bg-zinc-900 p-1"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="tab"
      :aria-selected="model === option.value"
      class="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
      :class="
        model === option.value
          ? 'bg-green-500 text-black'
          : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
      "
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
