<template>
  <div class="flex flex-col items-center gap-3 sm:flex-row">
    <!-- Par de ações da apresentação: entrar ou ver a demonstração. -->
    <SpotifyLoginButton size="lg" block />
    <UiButton to="/demo" variant="secondary" size="lg" block>
      Ver demonstração
    </UiButton>
  </div>
</template>
