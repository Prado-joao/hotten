<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    /** Tamanho real do card, em px */
    width: number;
    height: number;
    /** Espaço máximo da prévia na tela */
    maxWidth?: number;
    maxHeight?: number;
  }>(),
  { maxWidth: 320, maxHeight: 560 },
);

// A prévia ocupa a largura disponível (até `maxWidth`) e escala o card para
// caber nela, sem largura fixa: em telas estreitas, ela encolhe junto.
const frame = useTemplateRef<HTMLElement>("frame");
/** Largura medida da coluna; antes de medir (SSR), usa o máximo. */
const available = ref(props.maxWidth);

const scale = computed(() =>
  Math.min(
    Math.min(available.value, props.maxWidth) / props.width,
    props.maxHeight / props.height,
  ),
);

let observer: ResizeObserver | undefined;
onMounted(() => {
  if (!frame.value) return;
  observer = new ResizeObserver(([entry]) => {
    if (entry) available.value = entry.contentRect.width;
  });
  observer.observe(frame.value);
});
onBeforeUnmount(() => observer?.disconnect());

// Elemento do card no tamanho real, usado para gerar a imagem.
const el = useTemplateRef<HTMLElement>("el");
defineExpose({ el });
</script>

<template>
  <div
    ref="frame"
    class="flex w-full min-w-0 shrink-0 justify-center"
    :style="{ maxWidth: `${maxWidth}px` }"
  >
    <!-- O card tem o tamanho real e é reduzido só na tela -->
    <div
      class="shrink-0 overflow-hidden rounded-xl shadow-2xl ring-1 ring-zinc-800"
      :style="{ width: `${width * scale}px`, height: `${height * scale}px` }"
    >
      <div
        :style="{
          width: `${width}px`,
          height: `${height}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
        }"
      >
        <div ref="el">
          <slot />
        </div>
      </div>
    </div>
  </div>
</template>
