<script setup lang="ts">
const { loggedIn, user, clear } = useUserSession();
</script>

<template>
  <main
    class="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center gap-6"
  >
    <h1 class="text-4xl font-bold">Soundprint</h1>

    <div v-if="loggedIn" class="flex flex-col items-center gap-4">
      <img
        v-if="user?.avatar"
        :src="user.avatar"
        class="w-24 h-24 rounded-full"
      />
      <p class="text-xl">Olá, {{ user?.name }}!</p>
      <div class="flex gap-3">
        <NuxtLink
          to="/compartilhar"
          class="px-4 py-2 rounded-full bg-green-500 text-black font-semibold hover:bg-green-400"
        >
          Compartilhar
        </NuxtLink>
        <button
          @click="clear"
          class="px-4 py-2 rounded-full bg-zinc-800 hover:bg-zinc-700"
        >
          Sair
        </button>
      </div>
      <Recap />
    </div>

    <a
      v-else
      href="/auth/spotify"
      class="px-6 py-3 rounded-full bg-green-500 text-black font-semibold hover:bg-green-400"
    >
      Entrar com Spotify
    </a>
  </main>
</template>
