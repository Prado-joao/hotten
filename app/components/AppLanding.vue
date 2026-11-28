<script setup lang="ts">
/** Escala da prévia do card (quadrado de 1080 px) no destaque da página. */
const PREVIEW_SCALE = 0.28;
const previewSize = `${1080 * PREVIEW_SCALE}px`;

const steps = [
  {
    title: "Entre com o Spotify",
    text: "Login pelo próprio Spotify. O Soundprint só lê a lista do que você mais ouviu.",
  },
  {
    title: "Veja sua retrospectiva",
    text: "Seus artistas, músicas e álbuns favoritos, em três períodos diferentes.",
  },
  {
    title: "Compartilhe o card",
    text: "Gere uma imagem pronta para os stories ou para o feed e poste onde quiser.",
  },
];

// Ícones no estilo "outline" (traço), desenhados em 24×24.
const features = [
  {
    title: "Top artistas, músicas e álbuns",
    text: "Os 10 mais ouvidos de cada lista. O top de álbuns é calculado a partir das suas 50 músicas favoritas.",
    icon: "m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z",
  },
  {
    title: "Três períodos",
    text: "Últimas 4 semanas, últimos 6 meses e último ano, com troca instantânea entre eles.",
    icon: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5",
  },
  {
    title: "Card compartilhável",
    text: "Uma imagem no estilo retrospectiva, em 1080×1920 para stories ou 1080×1080 para o feed.",
    icon: "M7.217 10.907a2.25 2.25 0 1 0 0 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186 9.566-5.314m-9.566 7.5 9.566 5.314m0 0a2.25 2.25 0 1 0 3.935 2.186 2.25 2.25 0 0 0-3.935-2.186Zm0-12.814a2.25 2.25 0 1 0 3.933-2.185 2.25 2.25 0 0 0-3.933 2.185Z",
  },
];
</script>

<template>
  <GlowingWordmark />

  <div class="mx-auto max-w-6xl px-4">
    <!-- Destaque -->
    <section
      class="flex flex-col items-center gap-12 pb-16 pt-4 md:flex-row md:justify-between md:pb-24 md:pt-8"
    >
      <div class="max-w-xl text-center md:text-left">
        <p
          class="mb-4 inline-block rounded-full border border-green-500/30 bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-300"
        >
          Sua retrospectiva musical, quando quiser
        </p>
        <h1 class="text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Descubra a <span class="text-green-400">trilha sonora</span> do seu mês
        </h1>
        <p class="mt-5 text-lg text-zinc-400">
          Conecte seu Spotify e veja seus artistas, músicas e álbuns mais ouvidos
          nas últimas 4 semanas, nos últimos 6 meses ou no último ano. Depois,
          transforme tudo em um card para compartilhar.
        </p>

        <div
          class="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start"
        >
          <a
            href="/auth/spotify"
            class="w-full rounded-full bg-green-500 px-6 py-3 text-center font-semibold text-black hover:bg-green-400 sm:w-auto"
          >
            Entrar com Spotify
          </a>
          <NuxtLink
            to="/demo"
            class="w-full rounded-full border border-zinc-700 px-6 py-3 text-center font-semibold hover:border-zinc-500 hover:bg-zinc-900 sm:w-auto"
          >
            Ver demonstração
          </NuxtLink>
        </div>

        <p class="mt-4 text-xs text-zinc-500">
          O app ainda está em modo de desenvolvimento no Spotify: por enquanto,
          só usuários de teste cadastrados conseguem entrar. A demonstração
          mostra tudo com dados de exemplo.
        </p>
      </div>

      <!-- Prévia do card com os dados do demo -->
      <div
        class="shrink-0 rotate-2 overflow-hidden rounded-2xl shadow-2xl shadow-green-500/10 ring-1 ring-zinc-800"
        :style="{ width: previewSize, height: previewSize }"
        aria-hidden="true"
      >
        <div
          :style="{
            width: '1080px',
            height: '1080px',
            transform: `scale(${PREVIEW_SCALE})`,
            transformOrigin: 'top left',
          }"
        >
          <ShareCard
            :user-name="DEMO_USER.name"
            :user-avatar="DEMO_USER.avatar"
            :top="DEMO_TOP.short_term"
            period-title="Últimas 4 semanas"
            format="square"
          />
        </div>
      </div>
    </section>

    <!-- Como funciona -->
    <section class="border-t border-zinc-800 py-16">
      <h2 class="text-center text-3xl font-bold">Como funciona</h2>
      <ol class="mt-10 grid gap-6 md:grid-cols-3">
        <li
          v-for="(step, i) in steps"
          :key="step.title"
          class="rounded-2xl bg-zinc-900 p-6"
        >
          <span
            class="flex h-10 w-10 items-center justify-center rounded-full bg-green-500 font-extrabold text-black"
          >
            {{ i + 1 }}
          </span>
          <h3 class="mt-4 text-lg font-bold">{{ step.title }}</h3>
          <p class="mt-2 text-zinc-400">{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <!-- Funcionalidades -->
    <section class="border-t border-zinc-800 py-16">
      <h2 class="text-center text-3xl font-bold">O que você encontra</h2>
      <div class="mt-10 grid gap-6 md:grid-cols-3">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="rounded-2xl border border-zinc-800 p-6"
        >
          <svg
            class="h-8 w-8 text-green-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path :d="feature.icon" />
          </svg>
          <h3 class="mt-4 text-lg font-bold">{{ feature.title }}</h3>
          <p class="mt-2 text-zinc-400">{{ feature.text }}</p>
        </div>
      </div>
    </section>

    <!-- Chamada final -->
    <section class="border-t border-zinc-800 py-16 text-center">
      <h2 class="text-3xl font-bold">Pronto para ver a sua?</h2>
      <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a
          href="/auth/spotify"
          class="w-full rounded-full bg-green-500 px-6 py-3 font-semibold text-black hover:bg-green-400 sm:w-auto"
        >
          Entrar com Spotify
        </a>
        <NuxtLink
          to="/demo"
          class="w-full rounded-full border border-zinc-700 px-6 py-3 font-semibold hover:border-zinc-500 hover:bg-zinc-900 sm:w-auto"
        >
          Ver demonstração
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
