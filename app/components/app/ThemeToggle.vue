<script setup lang="ts">
const { theme, toggle } = useTheme();
const isDark = computed(() => theme.value === "dark");
</script>

<template>
  <!--
    Botão "ghost": lua no modo escuro, sol no claro. Os ícones trocam por CSS
    (data-theme), então já aparecem certos antes da hidratação.
  -->
  <UiIconButton
    size="lg"
    :label="`Mudar para o modo ${isDark ? 'claro' : 'escuro'}`"
    :title="`Mudar para o modo ${isDark ? 'claro' : 'escuro'}`"
    @click="toggle"
  >
    <Icon name="lucide:moon" class="hotten-show-dark h-5 w-5" aria-hidden="true" />
    <Icon name="lucide:sun" class="hotten-show-light h-5 w-5" aria-hidden="true" />
  </UiIconButton>
</template>
