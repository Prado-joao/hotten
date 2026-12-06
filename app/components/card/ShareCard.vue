<script setup lang="ts">
import type { ShareFormat } from "~/utils/share-formats";

const props = defineProps<{
  userName: string;
  userAvatar?: string;
  top: TopPeriod;
  /** Período por extenso, ex.: "Últimas 4 semanas" */
  periodTitle: string;
  period: TopRange;
  format: ShareFormat;
}>();

const artists = computed(() => props.top.artists.slice(0, 5));
const tracks = computed(() => props.top.tracks.slice(0, 5));
const album = computed(() => props.top.albums[0]);
const periodAccent = computed(
  () =>
    ({
      short_term: "hotten-text-violet",
      medium_term: "hotten-text-magenta",
      long_term: "hotten-text-orange",
    })[props.period],
);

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
        row: {
          row: "gap-[24px]",
          rank: "w-[48px] text-[40px]",
          thumb: "h-[80px] w-[80px]",
          title: "text-[40px]",
          subtitle: "text-[28px]",
        },
        albumRow: "gap-[40px]",
        albumCover: "h-[200px] w-[200px]",
        albumName: "text-[48px]",
        albumSubtitle: "text-[30px]",
        albumDetail: "text-[26px]",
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
        row: {
          row: "gap-[16px]",
          rank: "w-[32px] text-[30px]",
          thumb: "h-[64px] w-[64px]",
          title: "text-[30px]",
          subtitle: "text-[22px]",
        },
        albumRow: "gap-[32px]",
        albumCover: "h-[150px] w-[150px]",
        albumName: "text-[40px]",
        albumSubtitle: "text-[26px]",
        albumDetail: "text-[22px]",
      },
);
</script>

<template>
  <CardFrame :format="format" :footer-label="periodTitle" :class="c.root">
    <!-- Usuário e período -->
    <div class="flex items-center" :class="c.header">
      <UiThumb
        :src="userAvatar"
        crossorigin
        class="rounded-full bg-raised ring-4 ring-[var(--hotten-violet)]"
        :class="c.avatar"
        :fallback-class="`flex items-center justify-center font-bold hotten-text-violet ${c.name}`"
      >
        {{ userName.charAt(0).toUpperCase() }}
      </UiThumb>
      <div class="min-w-0">
        <p class="truncate font-extrabold" :class="c.name">{{ userName }}</p>
        <p class="mt-[8px] text-muted" :class="c.subtitle">
          Minha retrospectiva ·
          <span class="font-semibold" :class="periodAccent">{{ periodTitle }}</span>
        </p>
      </div>
    </div>

    <!-- Top artistas e top músicas -->
    <div :class="c.lists">
      <section class="min-w-0">
        <CardLabel :class="c.sectionTitle">Top artistas</CardLabel>
        <ol class="flex flex-col" :class="c.rows">
          <CardRankRow
            v-for="(artist, i) in artists"
            :key="artist.name"
            :rank="i + 1"
            :title="artist.name"
            :image="artist.image"
            round
            :sizes="c.row"
          />
        </ol>
      </section>

      <section class="min-w-0">
        <CardLabel :class="c.sectionTitle">Top músicas</CardLabel>
        <ol class="flex flex-col" :class="c.rows">
          <CardRankRow
            v-for="(track, i) in tracks"
            :key="track.name + i"
            :rank="i + 1"
            :title="track.name"
            :subtitle="track.artists"
            :image="track.image"
            :sizes="c.row"
          />
        </ol>
      </section>
    </div>

    <!-- Álbum nº 1 -->
    <section v-if="album" class="min-w-0">
      <CardLabel :class="c.sectionTitle">Álbum nº 1</CardLabel>
      <div class="flex items-center" :class="c.albumRow">
        <UiThumb
          :src="album.image"
          crossorigin
          class="rounded-xl bg-raised shadow-2xl"
          :class="c.albumCover"
        />
        <div class="min-w-0">
          <p class="line-clamp-2 font-extrabold" :class="c.albumName">{{ album.name }}</p>
          <p class="mt-[8px] truncate text-muted" :class="c.albumSubtitle">
            {{ album.artists }}
          </p>
          <p class="mt-[8px] text-subtle" :class="c.albumDetail">
            {{ album.trackCount }}
            {{ album.trackCount === 1 ? "música" : "músicas" }} no top 50
          </p>
        </div>
      </div>
    </section>
  </CardFrame>
</template>
