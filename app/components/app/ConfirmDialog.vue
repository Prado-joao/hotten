<script setup lang="ts">
// Montado uma vez no layout; abre quando alguém chama useConfirmDialog().confirm.
const { pending, settle } = useConfirmDialog();
const dialog = ref<HTMLDialogElement | null>(null);

// `showModal()` centraliza, escurece o fundo, prende o foco e fecha com Esc.
watch(pending, (request) => {
  const el = dialog.value;
  if (!el) return;
  if (request && !el.open) el.showModal();
  if (!request && el.open) el.close();
});

// Esc e qualquer outro fechamento contam como "cancelar".
function onClose() {
  if (pending.value) settle(false);
}

// Clique no fundo escurecido (fora do painel) também cancela.
function onBackdropClick(event: MouseEvent) {
  if (event.target === dialog.value) settle(false);
}
</script>

<template>
  <dialog
    ref="dialog"
    class="hotten-confirm m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-line bg-surface p-0 text-fg shadow-2xl"
    aria-labelledby="confirm-dialog-title"
    :aria-describedby="pending?.message ? 'confirm-dialog-message' : undefined"
    @close="onClose"
    @click="onBackdropClick"
  >
    <div v-if="pending" class="p-6">
      <h2 id="confirm-dialog-title" class="text-lg font-bold">
        {{ pending.title }}
      </h2>
      <p
        v-if="pending.message"
        id="confirm-dialog-message"
        class="mt-2 text-sm text-muted"
      >
        {{ pending.message }}
      </p>
      <div class="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <UiButton variant="secondary" @click="settle(false)">
          {{ pending.cancelLabel ?? "Cancelar" }}
        </UiButton>
        <!-- autofocus: Enter confirma, como no confirm nativo -->
        <UiButton autofocus @click="settle(true)">
          {{ pending.confirmLabel ?? "Continuar" }}
        </UiButton>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
.hotten-confirm::backdrop {
  background: rgb(7 6 11 / 0.75);
  backdrop-filter: blur(4px);
}
</style>
