<script setup lang="ts">
type Item = { name: string; image?: string; url?: string; artists?: string };

type Range = "short_term" | "medium_term" | "long_term";

const periods: { value: Range; label: string }[] = [
  { value: "short_term", label: "4 semanas" },
  { value: "medium_term", label: "6 meses" },
  { value: "long_term", label: "1 ano" },
];

const range = ref<Range>("short_term");

const { data, status, error } = await useFetch<{
  artists: Item[];
  tracks: Item[];
}>("/api/top", { query: { range } });
</script>

<template>
  <section class="w-full max-w-5xl px-4">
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

    <div v-else-if="data" class="grid gap-10 md:grid-cols-2">
      <div>
        <h2 class="mb-4 text-2xl font-bold">Top artistas</h2>
        <ol class="space-y-3">
          <li v-for="(artist, i) in data.artists" :key="artist.name">
            <a
              :href="artist.url"
              target="_blank"
              class="flex items-center gap-4 rounded-xl bg-zinc-900 p-3 hover:bg-zinc-800"
            >
              <span class="w-6 text-right font-bold text-green-400">{{
                i + 1
              }}</span>
              <img
                v-if="artist.image"
                :src="artist.image"
                class="h-14 w-14 rounded-full object-cover"
              />
              <span class="font-semibold">{{ artist.name }}</span>
            </a>
          </li>
        </ol>
      </div>

      <div>
        <h2 class="mb-4 text-2xl font-bold">Top músicas</h2>
        <ol class="space-y-3">
          <li v-for="(track, i) in data.tracks" :key="track.name + i">
            <a
              :href="track.url"
              target="_blank"
              class="flex items-center gap-4 rounded-xl bg-zinc-900 p-3 hover:bg-zinc-800"
            >
              <span class="w-6 text-right font-bold text-green-400">{{
                i + 1
              }}</span>
              <img
                v-if="track.image"
                :src="track.image"
                class="h-14 w-14 rounded-md object-cover"
              />
              <div>
                <p class="font-semibold">{{ track.name }}</p>
                <p class="text-sm text-zinc-400">{{ track.artists }}</p>
              </div>
            </a>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
