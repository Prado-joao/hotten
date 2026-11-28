<script setup lang="ts">
import { toPng } from "html-to-image";
import { SHARE_FORMATS, type ShareFormat } from "~/utils/share-formats";

definePageMeta({ middleware: "auth" });
useHead({ title: "Compartilhar · Soundprint" });

/** Espaço máximo da prévia na tela. A imagem é gerada no tamanho real. */
const PREVIEW_MAX_WIDTH = 320;
const PREVIEW_MAX_HEIGHT = 560;
/** GIF transparente 1x1 usado no lugar de imagens que não puderem ser baixadas. */
const IMAGE_PLACEHOLDER =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const { user } = useUserSession();
// Mesmos dados da página inicial, servidos pelo cache do servidor.
const { data, status } = await useFetch<TopResponse>("/api/top");

const range = ref<TopRange>("short_term");
const format = ref<ShareFormat>("story");

const top = computed(() => data.value?.[range.value]);
const period = computed(() => PERIODS.find((p) => p.value === range.value)!);
const size = computed(() => SHARE_FORMATS.find((f) => f.value === format.value)!);
const scale = computed(() =>
  Math.min(
    PREVIEW_MAX_WIDTH / size.value.width,
    PREVIEW_MAX_HEIGHT / size.value.height,
  ),
);
const fileName = computed(
  () =>
    `soundprint-${period.value.label.replace(/\s+/g, "-")}-${size.value.slug}.png`,
);

const cardEl = useTemplateRef<HTMLElement>("cardEl");
const generating = ref(false);
const message = ref("");

// O PNG da combinação atual fica guardado e serve para "Baixar" e "Compartilhar"
// sem gerar de novo. Muda quando o período, o formato ou os dados mudam.
const imageKey = computed(
  () => `${range.value}|${format.value}|${data.value?.fetchedAt}`,
);
let image: { key: string; file: File; url: string } | null = null;

async function getImage() {
  const key = imageKey.value;
  if (image?.key === key) return image;
  if (!cardEl.value) throw new Error("Card não encontrado");

  const { width, height } = size.value;
  const dataUrl = await toPng(cardEl.value, {
    width,
    height,
    pixelRatio: 1,
    imagePlaceholder: IMAGE_PLACEHOLDER,
  });
  const blob = await (await fetch(dataUrl)).blob();

  if (image) URL.revokeObjectURL(image.url);
  image = {
    key,
    file: new File([blob], fileName.value, { type: "image/png" }),
    url: URL.createObjectURL(blob),
  };
  return image;
}

async function run(task: () => Promise<void>) {
  if (generating.value) return;
  generating.value = true;
  message.value = "";
  try {
    await task();
  } catch (err) {
    console.error(err);
    message.value = "Não foi possível gerar a imagem.";
  } finally {
    generating.value = false;
  }
}

function download() {
  return run(async () => {
    const { url, file } = await getImage();
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
  });
}

function share() {
  return run(async () => {
    const { file } = await getImage();
    try {
      await navigator.share({
        files: [file],
        title: "Minha retrospectiva no Soundprint",
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      // Alguns navegadores (ex.: Safari) recusam o compartilhamento se gerar a
      // imagem demorou. Ela já fica pronta, então o próximo toque funciona.
      if (err instanceof DOMException && err.name === "NotAllowedError") {
        message.value = "A imagem está pronta. Toque em Compartilhar de novo.";
        return;
      }
      throw err;
    }
  });
}

// O botão nativo só aparece no celular (tela de toque) com suporte a arquivos.
const canNativeShare = ref(false);
onMounted(() => {
  const probe = new File([""], "card.png", { type: "image/png" });
  canNativeShare.value =
    window.matchMedia("(pointer: coarse)").matches &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [probe] });
});
onBeforeUnmount(() => {
  if (image) URL.revokeObjectURL(image.url);
});
</script>

<template>
  <main class="min-h-screen bg-zinc-950 text-white">
    <div class="mx-auto flex max-w-4xl flex-col gap-8 px-4 py-8">
      <header class="flex items-center justify-between gap-4">
        <NuxtLink
          to="/"
          class="rounded-full bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
        >
          ← Voltar
        </NuxtLink>
        <h1 class="text-2xl font-bold">Compartilhar</h1>
        <span class="w-20" aria-hidden="true" />
      </header>

      <p v-if="!data && status === 'pending'" class="text-center text-zinc-400">
        Carregando sua retrospectiva...
      </p>
      <p v-else-if="!top || !user" class="text-center text-red-400">
        Não foi possível carregar seus dados.
      </p>

      <div
        v-else
        class="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-center md:gap-12"
      >
        <!-- Prévia: o card tem o tamanho real e é reduzido só na tela -->
        <div
          class="shrink-0 overflow-hidden rounded-xl shadow-2xl ring-1 ring-zinc-800"
          :style="{
            width: `${size.width * scale}px`,
            height: `${size.height * scale}px`,
          }"
        >
          <div
            :style="{
              width: `${size.width}px`,
              height: `${size.height}px`,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }"
          >
            <div ref="cardEl">
              <ShareCard
                :user-name="user.name"
                :user-avatar="user.avatar"
                :top="top"
                :period-title="period.title"
                :format="format"
              />
            </div>
          </div>
        </div>

        <!-- Opções e ações -->
        <div class="flex w-full max-w-xs flex-col gap-6">
          <div class="flex flex-col gap-2">
            <span class="text-sm font-semibold text-zinc-400">Período</span>
            <OptionTabs v-model="range" :options="PERIODS" label="Período" />
          </div>

          <div class="flex flex-col gap-2">
            <span class="text-sm font-semibold text-zinc-400">Formato</span>
            <OptionTabs v-model="format" :options="SHARE_FORMATS" label="Formato" />
            <span class="text-xs text-zinc-500">
              {{ size.width }} × {{ size.height }} px
            </span>
          </div>

          <div class="flex flex-col gap-3">
            <button
              type="button"
              class="rounded-full bg-green-500 px-6 py-3 font-semibold text-black hover:bg-green-400 disabled:cursor-wait disabled:opacity-60"
              :disabled="generating"
              @click="download"
            >
              {{ generating ? "Gerando imagem..." : "Baixar imagem" }}
            </button>
            <button
              v-if="canNativeShare"
              type="button"
              class="rounded-full bg-zinc-800 px-6 py-3 font-semibold hover:bg-zinc-700 disabled:cursor-wait disabled:opacity-60"
              :disabled="generating"
              @click="share"
            >
              Compartilhar
            </button>
            <p v-if="message" class="text-center text-sm text-zinc-400">
              {{ message }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
