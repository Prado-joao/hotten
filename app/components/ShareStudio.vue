<script setup lang="ts">
import { SHARE_FORMATS, type ShareFormat } from "~/utils/share-formats";

// Mesmos dados da retrospectiva: os reais (do cache do servidor) ou os do demo.
const { demo, user, data, status } = await useRecapData();
const backLink = demo ? "/demo" : "/";

const range = ref<TopRange>("short_term");
const format = ref<ShareFormat>("story");

const top = computed(() => data.value?.[range.value]);
const period = computed(() => PERIODS.find((p) => p.value === range.value)!);
const size = computed(() => SHARE_FORMATS.find((f) => f.value === format.value)!);

const preview = useTemplateRef<{ el: HTMLElement | null }>("preview");
const exporter = useCardExport({
  element: () => preview.value?.el,
  width: () => size.value.width,
  height: () => size.value.height,
  fileName: () =>
    `hotten-${period.value.label.replace(/\s+/g, "-")}-${size.value.slug}.png`,
  key: () => `${range.value}|${format.value}|${data.value?.fetchedAt}`,
  shareTitle: "Minha retrospectiva no Hotten",
});
</script>

<template>
  <section class="mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-8">
    <header class="flex items-center justify-between gap-4">
      <NuxtLink
        :to="backLink"
        class="rounded-full bg-zinc-800 px-4 py-2 text-sm hover:bg-zinc-700"
      >
        <Icon name="lucide:arrow-left" class="mr-1 inline h-4 w-4" aria-hidden="true" />
        Voltar
      </NuxtLink>
      <h1 class="text-2xl font-bold">Compartilhar</h1>
      <span class="w-20" aria-hidden="true" />
    </header>

    <p v-if="!data && status === 'pending'" class="text-center text-zinc-400">
      Carregando sua retrospectiva...
    </p>
    <p v-else-if="!top || !user" class="hotten-error text-center">
      Não foi possível carregar seus dados.
    </p>

    <div
      v-else
      class="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-center md:gap-12"
    >
      <CardPreview ref="preview" :width="size.width" :height="size.height">
        <ShareCard
          :user-name="user.name"
          :user-avatar="user.avatar"
          :top="top"
          :period-title="period.title"
          :period="range"
          :format="format"
        />
      </CardPreview>

      <!-- Opções e ações -->
      <div class="flex w-full max-w-xs flex-col gap-6">
        <div class="flex flex-col gap-2">
          <span class="text-sm font-semibold text-zinc-400">Período</span>
          <OptionTabs v-model="range" :options="PERIODS" label="Período" />
        </div>

        <div class="flex flex-col gap-2">
          <span class="text-sm font-semibold text-zinc-400">Formato</span>
          <OptionTabs v-model="format" :options="SHARE_FORMATS" label="Formato" />
          <span class="text-xs text-zinc-500">
            {{ size.width }} × {{ size.height }} px
          </span>
        </div>

        <CardExportActions :exporter="exporter" />
      </div>
    </div>
  </section>
</template>
