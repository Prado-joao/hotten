<script setup lang="ts">
const { demo, user, data, status, refreshing, refreshError, refresh } =
  await useRecapData();

const range = ref<TopRange>("short_term");
const current = computed(() => data.value?.[range.value]);
const shareLink = demo ? "/demo/compartilhar" : "/compartilhar";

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
  <section class="mx-auto w-full max-w-6xl px-4 py-10">
    <div
      class="mb-8 flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left"
    >
      <div>
        <h1 class="text-3xl font-extrabold sm:text-4xl">Sua retrospectiva</h1>
        <p v-if="user" class="mt-1 text-zinc-400">
          Olá, {{ user.name }}! Estes são os seus mais ouvidos.
        </p>
      </div>
      <NuxtLink
        :to="shareLink"
        class="shrink-0 rounded-full bg-green-500 px-5 py-2.5 font-semibold text-black hover:bg-green-400"
      >
        Compartilhar card
      </NuxtLink>
    </div>

    <OptionTabs
      v-model="range"
      :options="PERIODS"
      label="Período"
      class="mx-auto"
    />

    <div
      class="mb-8 mt-3 flex min-h-5 items-center justify-center gap-2 text-xs text-zinc-500"
    >
      <span v-if="demo">Dados de exemplo</span>
      <template v-else-if="data">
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
    <p v-else-if="!data" class="text-center text-red-400">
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
