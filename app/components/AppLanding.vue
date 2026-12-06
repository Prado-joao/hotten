<script setup lang="ts">
/** Tamanho máximo da prévia do card (quadrado) no destaque da página. */
const PREVIEW_MAX_SIZE = 302;

const steps = [
  {
    title: "Entre com o Spotify",
    text: "Login pelo próprio Spotify. O Hotten só lê a lista do que você mais ouviu.",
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

const features = [
  {
    title: "Top artistas, músicas e álbuns",
    text: "Os 10 mais ouvidos de cada lista. O top de álbuns é calculado a partir das suas 50 músicas favoritas.",
    icon: "lucide:music-2",
  },
  {
    title: "Três períodos",
    text: "Últimas 4 semanas, últimos 6 meses e último ano, com troca instantânea entre eles.",
    icon: "lucide:calendar-days",
  },
  {
    title: "Card compartilhável",
    text: "Uma imagem no estilo retrospectiva, em 1080×1920 para stories ou 1080×1080 para o feed.",
    icon: "lucide:share-2",
  },
];
</script>

<template>
  <section>
    <GlowingWordmark />
    <div class="mx-auto max-w-6xl px-4">
      <!-- Destaque -->
      <div
        class="flex flex-col items-center gap-12 pb-16 pt-4 md:flex-row md:justify-between md:pb-24 md:pt-8"
      >
        <div class="max-w-xl text-center md:text-left">
          <p
            class="hotten-pill mb-4 inline-block rounded-full border px-3 py-1 text-xs font-semibold"
          >
            Sua retrospectiva musical, quando quiser
          </p>
          <h1
            class="text-4xl font-bold leading-tight tracking-tight sm:text-6xl"
          >
            Descubra a
            <span class="hotten-gradient-word">trilha sonora</span> do seu mês
          </h1>
          <p class="mt-5 text-base text-muted">
            Conecte seu Spotify e veja seus artistas, músicas e álbuns mais
            ouvidos nas últimas 4 semanas, nos últimos 6 meses ou no último ano.
            Depois, transforme tudo em um card para compartilhar.
          </p>

          <div
            class="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start"
          >
            <a
              href="/auth/spotify"
              class="hotten-button hotten-button--primary w-full px-6 py-3 text-center sm:w-auto"
            >
              Entrar com Spotify
            </a>
            <NuxtLink
              to="/demo"
              class="hotten-button hotten-button--secondary w-full px-6 py-3 text-center sm:w-auto"
            >
              Ver demonstração
            </NuxtLink>
          </div>

          <p class="mt-4 text-xs text-subtle">
            O app ainda está em modo de desenvolvimento no Spotify: por
            enquanto, só usuários de teste cadastrados conseguem entrar. A
            demonstração mostra tudo com dados de exemplo.
          </p>
        </div>

        <!-- Prévia do card com os dados do demo; encolhe em telas estreitas -->
        <CardPreview
          :width="1080"
          :height="1080"
          :max-width="PREVIEW_MAX_SIZE"
          :max-height="PREVIEW_MAX_SIZE"
          class="rotate-2"
          aria-hidden="true"
        >
          <ShareCard
            :user-name="DEMO_USER.name"
            :user-avatar="DEMO_USER.avatar"
            :top="DEMO_TOP.short_term"
            period-title="Últimas 4 semanas"
            period="short_term"
            format="square"
          />
        </CardPreview>
      </div>
    </div>
  </section>

  <div class="mx-auto max-w-6xl px-4">
    <!-- Como funciona -->
    <section class="border-t border-line py-16">
      <h2 class="text-center text-3xl font-bold">Como funciona</h2>
      <ol class="mt-10 grid gap-6 md:grid-cols-3">
        <li
          v-for="(step, i) in steps"
          :key="step.title"
          class="rounded-2xl bg-surface p-6"
        >
          <span
            class="hotten-step-number flex h-10 w-10 items-center justify-center rounded-full font-extrabold"
          >
            {{ i + 1 }}
          </span>
          <h3 class="mt-4 text-lg font-bold">{{ step.title }}</h3>
          <p class="mt-2 text-muted">{{ step.text }}</p>
        </li>
      </ol>
    </section>

    <!-- Funcionalidades -->
    <section class="border-t border-line py-16">
      <h2 class="text-center text-3xl font-bold">O que você encontra</h2>
      <div class="mt-10 grid gap-6 md:grid-cols-3">
        <div
          v-for="feature in features"
          :key="feature.title"
          class="rounded-2xl border border-line p-6"
        >
          <Icon
            :name="feature.icon"
            class="h-8 w-8 text-[var(--hotten-violet)]"
            aria-hidden="true"
          />
          <h3 class="mt-4 text-lg font-bold">{{ feature.title }}</h3>
          <p class="mt-2 text-muted">{{ feature.text }}</p>
        </div>
      </div>
    </section>

    <!-- Chamada final -->
    <section class="border-t border-line py-16 text-center">
      <h2 class="text-3xl font-bold">Pronto para ver a sua?</h2>
      <div
        class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
      >
        <a
          href="/auth/spotify"
          class="hotten-button hotten-button--primary w-full px-6 py-3 sm:w-auto"
        >
          Entrar com Spotify
        </a>
        <NuxtLink
          to="/demo"
          class="w-full rounded-full border border-line px-6 py-3 font-semibold hover:border-brand-violet hover:bg-raised sm:w-auto"
        >
          Ver demonstração
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
