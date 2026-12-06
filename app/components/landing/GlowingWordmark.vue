<script setup lang="ts">
import type { GlowRibbons } from "~/utils/glow-ribbons";

const props = withDefaults(
  defineProps<{
    /** Palavra desenhada */
    text?: string;
    /** Tamanho da palavra: 1 ocupa cerca de 80% da largura */
    scale?: number;
    /** Quanto as faixas se abrem em leque (0 = retas) */
    spread?: number;
    /** Brilho das faixas e do bloom */
    intensity?: number;
  }>(),
  { text: "Hotten", scale: 1, spread: 1, intensity: 1 },
);

/** Tempo máximo esperando a fonte; depois disso desenha com a fonte reserva. */
const FONT_TIMEOUT_MS = 3000;

async function waitForFont() {
  try {
    await Promise.race([
      document.fonts.load(`${BRAND_FONT.weight} 100px ${BRAND_FONT_STACK}`, props.text),
      new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT_MS)),
    ]);
  } catch {
    // Sem a Font Loading API: segue com o que houver.
  }
}

// A fonte começa a carregar já no setup (no cliente), em paralelo com a
// montagem do <ClientOnly>; quando o canvas existir, ela costuma estar pronta.
const fontReady = import.meta.client ? waitForFont() : Promise.resolve();

// O canvas fica dentro do <ClientOnly>: a ref só existe depois que ele monta.
const canvasEl = useTemplateRef<HTMLCanvasElement>("canvasEl");
let effect: GlowRibbons | null = null;
let unmounted = false;

const stop = watch(canvasEl, async (canvas) => {
  if (!canvas || effect) return;
  stop();
  await fontReady;
  if (unmounted) return;
  // A entrada (palavra em fade e faixas escorrendo) é feita pelo próprio efeito.
  effect = createGlowRibbons(canvas, {
    text: props.text,
    scale: props.scale,
    spread: props.spread,
    intensity: props.intensity,
    fontFamily: BRAND_FONT_STACK,
    fontWeight: BRAND_FONT.weight,
  });
});

watch(
  () => [props.text, props.scale, props.spread, props.intensity] as const,
  ([text, scale, spread, intensity]) =>
    effect?.update({ text, scale, spread, intensity }),
);

onBeforeUnmount(() => {
  unmounted = true;
  stop();
  effect?.destroy();
  effect = null;
});
</script>

<template>
  <div
    class="glowing-wordmark hotten-theme-dark relative mt-4 overflow-hidden rounded-3xl"
    :style="{ backgroundColor: 'var(--hotten-bg)' }"
  >
    <!-- Texto para leitores de tela e buscadores; na tela, quem desenha é o canvas -->
    <p class="sr-only">{{ text }}</p>

    <ClientOnly>
      <canvas
        ref="canvasEl"
        aria-hidden="true"
        class="absolute inset-0 h-full w-full"
      />
    </ClientOnly>

    <!--
      Funde a borda inferior com o fundo da página no tema escuro. No claro a
      borda arredondada do painel já faz a separação.
    -->
    <div
      class="hotten-glow-fade pointer-events-none absolute inset-x-0 bottom-0 h-24 light:hidden"
    />
  </div>
</template>

<style scoped>
.glowing-wordmark {
  height: clamp(420px, 70vh, 640px);
}
</style>
