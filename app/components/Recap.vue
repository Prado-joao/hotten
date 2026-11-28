<script setup lang="ts">
const periods: { value: TopRange; label: string }[] = [
  { value: "short_term", label: "4 semanas" },
  { value: "medium_term", label: "6 meses" },
  { value: "long_term", label: "1 ano" },
];

const range = ref<TopRange>("short_term");

// Os três períodos chegam numa única requisição; trocar de aba não busca nada.
const { data, status, error } = await useFetch<TopResponse>("/api/top");
const current = computed(() => data.value?.[range.value]);

// "Atualizar": busca ignorando o cache do servidor. Os dados antigos continuam
// na tela até os novos chegarem, porque `data` só é trocado no fim.
const refreshing = ref(false);
const refreshError = ref(false);

async function refresh() {
  if (refreshing.value) return;
  refreshing.value = true;
  refreshError.value = false;
  try {
    data.value = await $fetch<TopResponse>("/api/top", {
      query: { refresh: "true" },
    });
  } catch {
    refreshError.value = true;
  } finally {
    refreshing.value = false;
  }
}

// O relógio só existe no cliente (evita diferença de hidratação com o SSR)
// e avança a cada 30 segundos para o texto "Atualizado há..." não ficar parado.
const now = ref<number | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  now.value = Date.now();
  timer = setInterval(() => (now.value = Date.now()), 30_000);
});
onBeforeUnmount(() => clearInterval(timer));

const updatedLabel = computed(() => {
  if (!data.value || now.value === null) return "";
  const minutes = Math.max(
    0,
    Math.floor((now.value - Date.parse(data.value.fetchedAt)) / 60_000),
  );
  if (minutes < 1) return "Atualizado agora mesmo";
  if (minutes < 60)
    return `Atualizado há ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24)
    return `Atualizado há ${hours} ${hours === 1 ? "hora" : "horas"}`;
  const days = Math.floor(hours / 24);
  return `Atualizado há ${days} ${days === 1 ? "dia" : "dias"}`;
});
</script>

<template>
  <section class="w-full max-w-6xl px-4">
    <div
      role="tablist"
      class="mx-auto flex w-fit gap-1 rounded-full bg-zinc-900 p-1"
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

    <div
      class="mb-8 mt-3 flex min-h-5 items-center justify-center gap-2 text-xs text-zinc-500"
    >
      <template v-if="data">
        <span v-if="updatedLabel">{{ updatedLabel }}</span>
        <span v-if="updatedLabel" aria-hidden="true">·</span>
        <button
          type="button"
          class="underline-offset-2 hover:text-white hover:underline disabled:cursor-wait disabled:no-underline disabled:hover:text-zinc-500"
          :disabled="refreshing"
          @click="refresh"
        >
          {{ refreshing ? "Atualizando..." : "Atualizar" }}
        </button>
        <span v-if="refreshError" class="text-red-400">
          Não foi possível atualizar.
        </span>
      </template>
    </div>

    <p
      v-if="!data && status === 'pending'"
      class="text-center text-zinc-400"
    >
      Carregando sua retrospectiva...
    </p>
    <p v-else-if="!data && error" class="text-center text-red-400">
      Não foi possível carregar seus dados.
    </p>

    <div v-else-if="current" class="grid gap-10 md:grid-cols-3">
      <div class="min-w-0">
        <h2 class="mb-4 text-2xl font-bold">Top artistas</h2>
        <ol class="space-y-3">
          <li v-for="(artist, i) in current.artists" :key="artist.name">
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
          <li v-for="(track, i) in current.tracks" :key="track.name + i">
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
          <li v-for="(album, i) in current.albums" :key="album.name + i">
            <RankCard
              :rank="i + 1"
              :title="album.name"
              :subtitle="album.artists"
              :detail="`${album.trackCount} ${album.trackCount === 1 ? 'música' : 'músicas'} no top 50${album.bestPosition ? ` · melhor #${album.bestPosition}` : ''}`"
              :image="album.image"
              :url="album.url"
            />
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>
