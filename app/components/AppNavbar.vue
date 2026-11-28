<script setup lang="ts">
const { loggedIn, user, clear } = useUserSession();
const demo = useDemoMode();
const route = useRoute();

const menuOpen = ref(false);
const menuRoot = useTemplateRef<HTMLElement>("menuRoot");

// O menu fecha ao trocar de página, ao clicar fora dele ou com Esc.
watch(() => route.fullPath, () => (menuOpen.value = false));

function onDocumentClick(event: MouseEvent) {
  if (!menuRoot.value?.contains(event.target as Node)) menuOpen.value = false;
}
function onKeydown(event: KeyboardEvent) {
  if (event.key === "Escape") menuOpen.value = false;
}
onMounted(() => {
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick);
  document.removeEventListener("keydown", onKeydown);
});

async function logout() {
  menuOpen.value = false;
  await clear();
  await navigateTo("/");
}
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b border-zinc-800/80 bg-zinc-950/75 backdrop-blur-md"
  >
    <nav
      class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4"
    >
      <NuxtLink
        to="/"
        class="flex items-center gap-2 text-xl font-extrabold tracking-tight"
      >
        <span class="h-3 w-3 rounded-full bg-green-500" aria-hidden="true" />
        Soundprint
      </NuxtLink>

      <div class="flex items-center gap-3 sm:gap-5">
        <NuxtLink
          to="/montar"
          class="text-sm font-semibold text-zinc-300 hover:text-white"
          active-class="text-green-400"
        >
          <span class="sm:hidden">Montar</span>
          <span class="hidden sm:inline">Monte seu card</span>
        </NuxtLink>

        <!-- Nas rotas de demo a sessão real nunca aparece: só o "Visitante" -->
        <div v-if="!demo && loggedIn && user" ref="menuRoot" class="relative">
          <button
            type="button"
            class="flex items-center gap-2 rounded-full p-1 hover:bg-zinc-800"
            :aria-expanded="menuOpen"
            aria-haspopup="menu"
            aria-label="Abrir menu do usuário"
            @click="menuOpen = !menuOpen"
          >
            <img
              v-if="user.avatar"
              :src="user.avatar"
              alt=""
              width="36"
              height="36"
              class="h-9 w-9 shrink-0 rounded-full object-cover"
            />
            <span
              v-else
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-800 font-bold text-green-400"
            >
              {{ user.name.charAt(0).toUpperCase() }}
            </span>
            <svg
              class="mr-1 h-4 w-4 text-zinc-400 transition-transform"
              :class="{ 'rotate-180': menuOpen }"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fill-rule="evenodd"
                d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.17l3.71-3.94a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
                clip-rule="evenodd"
              />
            </svg>
          </button>

          <div
            v-if="menuOpen"
            role="menu"
            class="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 py-1 shadow-2xl"
          >
            <p class="truncate px-4 py-2 text-sm font-semibold" :title="user.name">
              {{ user.name }}
            </p>
            <div class="my-1 border-t border-zinc-800" />
            <NuxtLink
              to="/compartilhar"
              role="menuitem"
              class="block px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              Compartilhar card
            </NuxtLink>
            <button
              type="button"
              role="menuitem"
              class="block w-full px-4 py-2 text-left text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
              @click="logout"
            >
              Sair
            </button>
          </div>
        </div>

        <div v-else class="flex items-center gap-3">
          <img
            v-if="demo && DEMO_USER.avatar"
            :src="DEMO_USER.avatar"
            :alt="DEMO_USER.name"
            :title="DEMO_USER.name"
            width="36"
            height="36"
            class="h-9 w-9 shrink-0 rounded-full object-cover"
          />
          <a
            href="/auth/spotify"
            class="rounded-full bg-green-500 px-4 py-2 text-sm font-semibold text-black hover:bg-green-400"
          >
            Entrar<span class="hidden sm:inline"> com Spotify</span>
          </a>
        </div>
      </div>
    </nav>

    <!-- Faixa do modo demonstração -->
    <div
      v-if="demo"
      class="border-t border-green-500/30 bg-green-500/10 px-4 py-2 text-center text-xs text-green-300 sm:text-sm"
    >
      <span class="font-semibold">Modo demonstração</span>
      <span class="text-green-300/80"> · dados de exemplo, fictícios.</span>
      <NuxtLink
        to="/"
        class="ml-1 underline underline-offset-2 hover:text-white"
      >
        Conhecer o Soundprint
      </NuxtLink>
    </div>
  </header>
</template>
