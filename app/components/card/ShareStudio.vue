<script setup lang="ts">
import type { ShareFormat } from "~/utils/share-formats";

// Mesmos dados da retrospectiva: os reais (do cache do servidor) ou os do demo.
const { demo, user, data, status } = await useRecapData();
const backLink = demo ? "/demo" : "/";

const range = ref<TopRange>("short_term");
const format = ref<ShareFormat>("story");

const top = computed(() => data.value?.[range.value]);
const period = computed(() => getPeriod(range.value));

const { size, exporter } = useCardStudio(format, {
  fileName: (size) => `hotten-${slugify(period.value.label)}-${size.slug}.png`,
  key: () => `${range.value}|${format.value}|${data.value?.fetchedAt}`,
  shareTitle: "Minha retrospectiva no Hotten",
});
</script>

<template>
  <UiContainer as="section" class="flex flex-col gap-8 py-8">
    <header class="flex items-center justify-between gap-4">
      <NuxtLink
        :to="backLink"
        class="rounded-full bg-raised px-4 py-2 text-sm hover:brightness-125"
      >
        <Icon name="lucide:arrow-left" class="mr-1 inline h-4 w-4" aria-hidden="true" />
        Voltar
      </NuxtLink>
      <h1 class="text-2xl font-bold">Compartilhar</h1>
      <span class="w-20" aria-hidden="true" />
    </header>

    <RecapDataState :loading="!data && status === 'pending'" :error="!top || !user">
      <div
        v-if="top && user"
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

        <CardExportPanel v-model:format="format" :exporter="exporter" show-size>
          <UiField label="Período">
            <UiTabs v-model="range" :options="PERIODS" label="Período" />
          </UiField>
        </CardExportPanel>
      </div>
    </RecapDataState>
  </UiContainer>
</template>
