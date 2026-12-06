<script setup lang="ts">
import { getShareFormat, type ShareFormat } from "~/utils/share-formats";

/**
 * Moldura comum dos cards exportados como imagem: tamanho real do formato,
 * fundo da marca, tema escuro fixo e rodapé com a marca. Espaçamentos internos
 * (padding e gap) vêm da classe passada ao componente.
 */
const props = defineProps<{
  format: ShareFormat;
  /** Texto à direita do rodapé (ex.: o período) */
  footerLabel: string;
}>();

const size = computed(() => getShareFormat(props.format));

// Medidas em px do tamanho real (1080 de largura), escritas por extenso para o
// Tailwind gerar as classes.
const footer = computed(() =>
  props.format === "story"
    ? { brand: "text-[40px]", label: "text-[28px]" }
    : { brand: "text-[32px]", label: "text-[24px]" },
);

const BACKGROUND =
  "radial-gradient(circle at 15% 0%, color-mix(in srgb, var(--hotten-violet) 24%, transparent), transparent 55%), radial-gradient(circle at 100% 100%, color-mix(in srgb, var(--hotten-magenta) 12%, transparent), transparent 45%), var(--hotten-bg)";
</script>

<template>
  <div
    class="hotten-theme-dark flex flex-col justify-between overflow-hidden font-sans leading-tight text-white"
    :style="{
      width: `${size.width}px`,
      height: `${size.height}px`,
      background: BACKGROUND,
    }"
  >
    <slot />

    <footer class="flex items-center justify-between">
      <span class="flex items-center gap-[12px] font-brand" :class="footer.brand">
        <img src="/brand/hotten-icon.svg" alt="" class="h-[0.8em] w-[0.8em]" />
        Hotten
      </span>
      <span class="text-subtle" :class="footer.label">{{ footerLabel }}</span>
    </footer>
  </div>
</template>
