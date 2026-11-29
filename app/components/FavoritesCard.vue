<script setup lang="ts">
import { SHARE_FORMATS, type ShareFormat } from "~/utils/share-formats";

const props = defineProps<{
  title: string;
  type: SearchType;
  items: readonly SearchResult[];
  format: ShareFormat;
}>();

const size = computed(
  () => SHARE_FORMATS.find((f) => f.value === props.format) ?? SHARE_FORMATS[0]!,
);
const first = computed(() => props.items[0]);
const rest = computed(() => props.items.slice(1));
const round = computed(() => props.type === "artist");

// Imagens que não carregarem dão lugar a um bloco cinza.
const failed = reactive(new Set<string>());
const canShow = (src?: string): src is string => !!src && !failed.has(src);
const onError = (src?: string) => src && failed.add(src);

// Medidas em px do tamanho real, escritas por extenso para o Tailwind.
const c = computed(() =>
  props.format === "story"
    ? {
        root: "p-[80px] gap-[40px]",
        title: "text-[64px]",
        body: "flex flex-col gap-[48px]",
        highlight: "flex items-center gap-[40px]",
        highlightImage: "h-[400px] w-[400px]",
        highlightLabel: "text-[30px]",
        highlightName: "text-[56px]",
        highlightSubtitle: "text-[34px]",
        list: "gap-[14px]",
        row: "gap-[24px]",
        rank: "w-[56px] text-[40px]",
        thumb: "h-[88px] w-[88px]",
        rowName: "text-[38px]",
        rowSubtitle: "text-[28px]",
        empty: "text-[40px]",
        brand: "text-[40px]",
        footer: "text-[28px]",
      }
    : {
        root: "p-[64px] gap-[32px]",
        title: "text-[44px]",
        body: "grid grid-cols-[360px_1fr] items-start gap-[48px]",
        highlight: "flex flex-col gap-[24px]",
        highlightImage: "h-[360px] w-[360px]",
        highlightLabel: "text-[24px]",
        highlightName: "text-[40px]",
        highlightSubtitle: "text-[26px]",
        list: "gap-[10px]",
        row: "gap-[16px]",
        rank: "w-[36px] text-[28px]",
        thumb: "h-[64px] w-[64px]",
        rowName: "text-[26px]",
        rowSubtitle: "text-[20px]",
        empty: "text-[32px]",
        brand: "text-[32px]",
        footer: "text-[22px]",
      },
);
</script>

<template>
  <div
    class="flex flex-col justify-between overflow-hidden font-sans leading-tight text-white"
    :class="c.root"
    :style="{
      width: `${size.width}px`,
      height: `${size.height}px`,
      background:
        'radial-gradient(circle at 15% 0%, color-mix(in srgb, var(--hotten-violet) 24%, transparent), transparent 55%), radial-gradient(circle at 100% 100%, color-mix(in srgb, var(--hotten-magenta) 12%, transparent), transparent 45%), var(--hotten-bg)',
    }"
  >
    <h2 class="line-clamp-2 font-extrabold tracking-tight" :class="c.title">
      {{ title }}
    </h2>

    <div v-if="first" class="min-h-0 flex-1" :class="c.body">
      <!-- Nº 1 em destaque -->
      <div class="min-w-0" :class="c.highlight">
        <img
          v-if="canShow(first.image)"
          :src="first.image"
          crossorigin="anonymous"
          alt=""
          class="shrink-0 bg-zinc-800 object-cover shadow-2xl ring-4 ring-[var(--hotten-violet)]"
          :class="[c.highlightImage, round ? 'rounded-full' : 'rounded-2xl']"
          @error="onError(first.image)"
        />
        <div
          v-else
          class="shrink-0 bg-zinc-800 ring-4 ring-[var(--hotten-violet)]"
          :class="[c.highlightImage, round ? 'rounded-full' : 'rounded-2xl']"
        />
        <div class="min-w-0">
          <p
            class="font-bold uppercase tracking-widest hotten-text-violet"
            :class="c.highlightLabel"
          >
            Nº 1
          </p>
          <p class="mt-[8px] line-clamp-3 font-extrabold" :class="c.highlightName">
            {{ first.name }}
          </p>
          <p
            v-if="first.subtitle"
            class="mt-[8px] truncate text-zinc-400"
            :class="c.highlightSubtitle"
          >
            {{ first.subtitle }}
          </p>
        </div>
      </div>

      <!-- Demais itens -->
      <ol v-if="rest.length" class="flex min-w-0 flex-col" :class="c.list">
        <li
          v-for="(item, i) in rest"
          :key="item.id"
          class="flex items-center"
          :class="c.row"
        >
          <span
            class="shrink-0 text-right font-extrabold hotten-text-violet"
            :class="c.rank"
          >
            {{ i + 2 }}
          </span>
          <img
            v-if="canShow(item.image)"
            :src="item.image"
            crossorigin="anonymous"
            alt=""
            class="shrink-0 bg-zinc-800 object-cover"
            :class="[c.thumb, round ? 'rounded-full' : 'rounded-md']"
            @error="onError(item.image)"
          />
          <div
            v-else
            class="shrink-0 bg-zinc-800"
            :class="[c.thumb, round ? 'rounded-full' : 'rounded-md']"
          />
          <div class="min-w-0">
            <p class="truncate font-bold" :class="c.rowName">{{ item.name }}</p>
            <p
              v-if="item.subtitle"
              class="truncate text-zinc-400"
              :class="c.rowSubtitle"
            >
              {{ item.subtitle }}
            </p>
          </div>
        </li>
      </ol>
    </div>

    <p
      v-else
      class="flex flex-1 items-center justify-center text-center text-zinc-500"
      :class="c.empty"
    >
      Adicione itens para montar seu card
    </p>

    <footer class="flex items-center justify-between">
      <span class="flex items-center gap-[12px] font-brand" :class="c.brand">
        <img src="/brand/hotten-icon.svg" alt="" class="h-[0.8em] w-[0.8em]" />
        Hotten
      </span>
      <span class="text-zinc-500" :class="c.footer">Monte o seu</span>
    </footer>
  </div>
</template>
