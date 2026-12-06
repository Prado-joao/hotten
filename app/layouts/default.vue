<template>
  <div class="hotten-bg flex min-h-screen flex-col text-fg">
    <AppNavbar />
    <main class="flex-1">
      <slot />
    </main>
    <AppFooter />
    <ConfirmDialog />
  </div>
</template>
