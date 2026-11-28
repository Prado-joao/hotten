<script setup lang="ts">
const periods: { value: TopRange; label: string }[] = [
  { value: "short_term", label: "4 semanas" },
  { value: "medium_term", label: "6 meses" },
  { value: "long_term", label: "1 ano" },
];

const range = ref<TopRange>("short_term");

const { data, status, error } = await useFetch<TopResponse>("/api/top", { query: { range } });
</script>

<template>
  <section class="w-full max-w-6xl px-4">
    <div
      role="tablist"
      class="mx-auto mb-8 flex w-fit gap-1 rounded-full bg-zinc-900 p-1"
    >
      <button
        v-for="period in periods"
        :key="period.value"
        type="button"
        role="tab"
        :aria-selected="range === period.value"
        class="rounded-full px-4 py-2 text-sm font-semibold transition-colors"
        :class="
          range === period.value
            ? 'bg-green-500 text-black'
            : 'text-zinc-400 hover:bg-zinc-800 hover:text-white'
        "
        @click="range = period.value"
      >
        {{ period.label }}
      </button>
    </div>

    <p v-if="status === 'pending'" class="text-center text-zinc-400">
      Carregando sua retrospectiva...
    </p>
    <p v-else-if="error" class="text-center text-red-400">
      Não foi possível carregar seus dados.
    </p>

    <div v-else-if="data" class="grid gap-10 md:grid-cols-3">
      <div class="min-w-0">
        <h2 class="mb-4 text-2xl font-bold">Top artistas</h2>
        <ol class="space-y-3">
          <li v-for="(artist, i) in data.artists" :key="artist.name">
            <RankCard
              :rank="i + 1"
              :title="artist.name"
              :image="artist.image"
              :url="artist.url"
              round-image
            />
          </li>
        </ol>
      </div>

      <div class="min-w-0">
        <h2 class="mb-4 text-2xl font-bold">Top músicas</h2>
        <ol class="space-y-3">
          <li v-for="(track, i) in data.tracks" :key="track.name + i">
            <RankCard
              :rank="i + 1"
              :title="track.name"
              :subtitle="track.artists"
              :image="track.image"
              :url="track.url"
            />
          </li>
        </ol>
      </div>

      <div class="min-w-0">
        <h2 class="mb-4 text-2xl font-bold">Top álbuns</h2>
        <ol class="space-y-3">
          <li v-for="(album, i) in data.albums" :key="album.name + i">
            <RankCard
              :rank="i + 1"
              :title="album.name"
              :subtitle="album.artists"
              :detail="`${album.trackCount} ${album.trackCount === 1 ? 'música' : 'músicas'} no top`"
              :image="album.image"
              :url="album.url"
            />
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
