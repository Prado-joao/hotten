<template>
  <div class="flex flex-col items-center gap-3 sm:flex-row">
    <!-- Com o Spotify ligado: entrar ou ver a demonstração. -->
    <template v-if="SPOTIFY_ENABLED">
      <SpotifyLoginButton size="lg" block />
      <UiButton to="/demo" variant="secondary" size="lg" block>
        Ver demonstração
      </UiButton>
    </template>
    <UiButton v-else to="/montar" size="lg" block>Montar meu card</UiButton>
  </div>
</template>
