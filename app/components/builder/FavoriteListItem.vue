<script setup lang="ts">
/** Item da lista do Monte seu card: posição, capa, nome e ações de ordem. */
defineProps<{
  item: SearchResult;
  rank: number;
  /** Capa redonda (artistas) */
  round?: boolean;
  first?: boolean;
  last?: boolean;
}>();

defineEmits<{ up: []; down: []; remove: [] }>();
</script>

<template>
  <li class="flex items-center gap-3 rounded-xl bg-surface p-2">
    <span class="w-6 shrink-0 text-right font-bold hotten-text-violet">
      {{ rank }}
    </span>
    <UiThumb
      :src="item.image"
      width="40"
      height="40"
      class="h-10 w-10"
      :class="round ? 'rounded-full' : 'rounded-md'"
    />
    <div class="min-w-0 flex-1">
      <p class="truncate font-semibold" :title="item.name">{{ item.name }}</p>
      <p v-if="item.subtitle" class="truncate text-sm text-muted">
        {{ item.subtitle }}
      </p>
    </div>
    <div class="flex shrink-0 gap-1">
      <UiIconButton
        icon="lucide:arrow-up"
        :label="`Subir ${item.name}`"
        :disabled="first"
        @click="$emit('up')"
      />
      <UiIconButton
        icon="lucide:arrow-down"
        :label="`Descer ${item.name}`"
        :disabled="last"
        @click="$emit('down')"
      />
      <UiIconButton
        icon="lucide:x"
        tone="danger"
        :label="`Remover ${item.name}`"
        @click="$emit('remove')"
      />
    </div>
  </li>
</template>
