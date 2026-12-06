<template>
  <div class="hotten-bg flex min-h-screen flex-col text-fg">
    <AppNavbar />
    <main class="flex-1">
      <slot />
    </main>
    <footer class="py-6 text-center text-sm text-muted">
      Feito por
      <a
        href="https://github.com/Prado-joao"
        target="_blank"
        rel="noopener"
        class="text-fg transition-colors hover:text-brand-magenta"
      >
        João Prado
      </a>
    </footer>
    <ConfirmDialog />
  </div>
</template>
