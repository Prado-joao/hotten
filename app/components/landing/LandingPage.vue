<script setup lang="ts">
/** Tamanho máximo da prévia do card (quadrado) no destaque da página. */
const PREVIEW_MAX_SIZE = 302;

/** Álbuns fictícios do modo demonstração, no formato dos itens do card. */
const previewItems: SearchResult[] = DEMO_TOP.short_term.albums.map((album) => ({
  id: album.name,
  name: album.name,
  subtitle: album.artists,
  image: album.image,
}));

const steps = [
  {
    title: "Escolha o tipo",
    text: "Álbuns, músicas ou artistas: cada card é de um tipo, com o título que você quiser.",
  },
  {
    title: "Monte seu top 10",
    text: "Busque seus favoritos e coloque na ordem. O nº 1 ganha destaque no card.",
  },
  {
    title: "Compartilhe o card",
    text: "Baixe a imagem pronta e poste nos stories, no feed ou onde quiser.",
  },
];

const features = [
  {
    title: "Artistas, músicas e álbuns",
    text: "Monte um card de cada, com até 10 favoritos na ordem que você escolher.",
    icon: "lucide:music-2",
  },
  {
    title: "Sem cadastro",
    text: "Abra e comece a montar: não precisa criar conta nem fazer login.",
    icon: "lucide:user-x",
  },
  {
    title: "Pronto para postar",
    text: "Uma imagem em 1080×1920 para os stories ou em 1080×1080 para o feed.",
    icon: "lucide:share-2",
  },
];
</script>

<template>
  <!--
    Hero e seções usam o UiContainer, o mesmo da navbar: o logo, a borda do
    hero e o título começam na mesma linha.
  -->
  <section>
    <UiContainer>
      <GlowingWordmark />
    </UiContainer>
    <UiContainer class="mt-12 md:mt-16">
      <!-- Destaque -->
      <div
        class="flex flex-col items-center gap-12 pb-16 md:flex-row md:justify-between md:pb-24"
      >
        <div class="max-w-xl text-center md:text-left">
          <p
            class="hotten-pill mb-4 inline-block rounded-full border px-3 py-1 text-xs font-semibold"
          >
            Seu top 10, do seu jeito
          </p>
          <h1
            class="text-4xl font-bold leading-tight tracking-tight sm:text-6xl"
          >
            Monte o card da sua
            <span class="hotten-gradient-word">trilha sonora</span>
          </h1>
          <p class="mt-5 text-base text-muted">
            Escolha seus artistas, músicas ou álbuns favoritos, coloque na ordem
            e gere uma imagem pronta para compartilhar.
          </p>

          <LandingCta class="mt-8 md:justify-start" />
        </div>

        <!-- Prévia do card com álbuns fictícios; encolhe em telas estreitas -->
        <CardPreview
          :width="1080"
          :height="1080"
          :max-width="PREVIEW_MAX_SIZE"
          :max-height="PREVIEW_MAX_SIZE"
          class="rotate-2"
          aria-hidden="true"
        >
          <FavoritesCard
            :title="cardTypeInfo('album').defaultTitle"
            type="album"
            :items="previewItems"
            format="square"
          />
        </CardPreview>
      </div>
    </UiContainer>
  </section>

  <UiContainer>
    <LandingSection title="Como funciona">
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
    </LandingSection>

    <LandingSection title="O que você encontra">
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
    </LandingSection>

    <LandingSection title="Pronto para montar o seu?">
      <LandingCta class="mt-8 justify-center" />
    </LandingSection>
  </UiContainer>
</template>
