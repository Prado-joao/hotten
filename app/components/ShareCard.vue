<script setup lang="ts">
import { SHARE_FORMATS, type ShareFormat } from "~/utils/share-formats";

const props = defineProps<{
  userName: string;
  userAvatar?: string;
  top: TopPeriod;
  /** Período por extenso, ex.: "Últimas 4 semanas" */
  periodTitle: string;
  format: ShareFormat;
}>();

const size = computed(
  () => SHARE_FORMATS.find((f) => f.value === props.format) ?? SHARE_FORMATS[0]!,
);
const artists = computed(() => props.top.artists.slice(0, 5));
const tracks = computed(() => props.top.tracks.slice(0, 5));
const album = computed(() => props.top.albums[0]);

// Imagens que não carregarem (ex.: avatar fora do CDN do Spotify) dão lugar a
// um bloco cinza, para não aparecer ícone de imagem quebrada no card.
const failed = reactive(new Set<string>());
const canShow = (src?: string): src is string => !!src && !failed.has(src);
const onError = (src?: string) => src && failed.add(src);

// Medidas em pixels do tamanho real (1080 de largura). Ficam escritas por
// extenso para o Tailwind gerar as classes.
const c = computed(() =>
  props.format === "story"
    ? {
        root: "p-[80px] gap-[48px]",
        header: "gap-[32px]",
        avatar: "h-[160px] w-[160px]",
        name: "text-[64px]",
        subtitle: "text-[34px]",
        lists: "flex flex-col gap-[48px]",
        sectionTitle: "mb-[24px] text-[32px]",
        rows: "gap-[16px]",
        row: "gap-[24px]",
        rank: "w-[48px] text-[40px]",
        thumb: "h-[80px] w-[80px]",
        rowTitle: "text-[40px]",
        rowSubtitle: "text-[28px]",
        albumRow: "gap-[40px]",
        albumCover: "h-[200px] w-[200px]",
        albumName: "text-[48px]",
        albumSubtitle: "text-[30px]",
        albumDetail: "text-[26px]",
        brand: "text-[40px]",
        footer: "text-[28px]",
      }
    : {
        root: "p-[64px] gap-[40px]",
        header: "gap-[28px]",
        avatar: "h-[112px] w-[112px]",
        name: "text-[52px]",
        subtitle: "text-[28px]",
        lists: "grid grid-cols-2 gap-[48px]",
        sectionTitle: "mb-[16px] text-[26px]",
        rows: "gap-[12px]",
        row: "gap-[16px]",
        rank: "w-[32px] text-[30px]",
        thumb: "h-[64px] w-[64px]",
        rowTitle: "text-[30px]",
        rowSubtitle: "text-[22px]",
        albumRow: "gap-[32px]",
        albumCover: "h-[150px] w-[150px]",
        albumName: "text-[40px]",
        albumSubtitle: "text-[26px]",
        albumDetail: "text-[22px]",
        brand: "text-[32px]",
        footer: "text-[24px]",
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
        'radial-gradient(circle at 15% 0%, rgba(34, 197, 94, 0.28), transparent 55%), radial-gradient(circle at 100% 100%, rgba(34, 197, 94, 0.12), transparent 45%), #09090b',
    }"
  >
    <!-- Usuário e período -->
    <div class="flex items-center" :class="c.header">
      <img
        v-if="canShow(userAvatar)"
        :src="userAvatar"
        crossorigin="anonymous"
        alt=""
        class="shrink-0 rounded-full bg-zinc-800 object-cover ring-4 ring-green-500"
        :class="c.avatar"
        @error="onError(userAvatar)"
      />
      <div
        v-else
        class="flex shrink-0 items-center justify-center rounded-full bg-zinc-800 font-bold text-green-400 ring-4 ring-green-500"
        :class="[c.avatar, c.name]"
      >
        {{ userName.charAt(0).toUpperCase() }}
      </div>
      <div class="min-w-0">
        <p class="truncate font-extrabold" :class="c.name">{{ userName }}</p>
        <p class="mt-[8px] text-zinc-400" :class="c.subtitle">
          Minha retrospectiva ·
          <span class="font-semibold text-green-400">{{ periodTitle }}</span>
        </p>
      </div>
    </div>

    <!-- Top artistas e top músicas -->
    <div :class="c.lists">
      <section class="min-w-0">
        <h2
          class="font-bold uppercase tracking-widest text-green-400"
          :class="c.sectionTitle"
        >
          Top artistas
        </h2>
        <ol class="flex flex-col" :class="c.rows">
          <li
            v-for="(artist, i) in artists"
            :key="artist.name"
            class="flex items-center"
            :class="c.row"
          >
            <span class="shrink-0 text-right font-extrabold text-green-400" :class="c.rank">
              {{ i + 1 }}
            </span>
            <img
              v-if="canShow(artist.image)"
              :src="artist.image"
              crossorigin="anonymous"
              alt=""
              class="shrink-0 rounded-full bg-zinc-800 object-cover"
              :class="c.thumb"
              @error="onError(artist.image)"
            />
            <div v-else class="shrink-0 rounded-full bg-zinc-800" :class="c.thumb" />
            <p class="min-w-0 truncate font-bold" :class="c.rowTitle">
              {{ artist.name }}
            </p>
          </li>
        </ol>
      </section>

      <section class="min-w-0">
        <h2
          class="font-bold uppercase tracking-widest text-green-400"
          :class="c.sectionTitle"
        >
          Top músicas
        </h2>
        <ol class="flex flex-col" :class="c.rows">
          <li
            v-for="(track, i) in tracks"
            :key="track.name + i"
            class="flex items-center"
            :class="c.row"
          >
            <span class="shrink-0 text-right font-extrabold text-green-400" :class="c.rank">
              {{ i + 1 }}
            </span>
            <img
              v-if="canShow(track.image)"
              :src="track.image"
              crossorigin="anonymous"
              alt=""
              class="shrink-0 rounded-md bg-zinc-800 object-cover"
              :class="c.thumb"
              @error="onError(track.image)"
            />
            <div v-else class="shrink-0 rounded-md bg-zinc-800" :class="c.thumb" />
            <div class="min-w-0">
              <p class="truncate font-bold" :class="c.rowTitle">{{ track.name }}</p>
              <p class="truncate text-zinc-400" :class="c.rowSubtitle">
                {{ track.artists }}
              </p>
            </div>
          </li>
        </ol>
      </section>
    </div>

    <!-- Álbum nº 1 -->
    <section v-if="album" class="min-w-0">
      <h2
        class="font-bold uppercase tracking-widest text-green-400"
        :class="c.sectionTitle"
      >
        Álbum nº 1
      </h2>
      <div class="flex items-center" :class="c.albumRow">
        <img
          v-if="canShow(album.image)"
          :src="album.image"
          crossorigin="anonymous"
          alt=""
          class="shrink-0 rounded-xl bg-zinc-800 object-cover shadow-2xl"
          :class="c.albumCover"
          @error="onError(album.image)"
        />
        <div v-else class="shrink-0 rounded-xl bg-zinc-800" :class="c.albumCover" />
        <div class="min-w-0">
          <p class="line-clamp-2 font-extrabold" :class="c.albumName">{{ album.name }}</p>
          <p class="mt-[8px] truncate text-zinc-400" :class="c.albumSubtitle">
            {{ album.artists }}
          </p>
          <p class="mt-[8px] text-zinc-500" :class="c.albumDetail">
            {{ album.trackCount }}
            {{ album.trackCount === 1 ? "música" : "músicas" }} no top 50
          </p>
        </div>
      </div>
    </section>

    <!-- Marca -->
    <footer class="flex items-center justify-between">
      <span class="flex items-center gap-[12px] font-extrabold tracking-tight" :class="c.brand">
        <span class="inline-block h-[0.6em] w-[0.6em] rounded-full bg-green-500" />
        Soundprint
      </span>
      <span class="text-zinc-500" :class="c.footer">{{ periodTitle }}</span>
    </footer>
  </div>
</template>
