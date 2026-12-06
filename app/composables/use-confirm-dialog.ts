export interface ConfirmOptions {
  title: string;
  message?: string;
  /** Texto do botão que confirma. Padrão: "Continuar". */
  confirmLabel?: string;
  /** Texto do botão que cancela. Padrão: "Cancelar". */
  cancelLabel?: string;
}

interface PendingConfirm extends ConfirmOptions {
  resolve: (ok: boolean) => void;
}

// Estado único da modal, compartilhado entre a página que pergunta e o
// `ConfirmDialog` do layout. Só é preenchido no cliente (a pergunta nasce de
// um clique), então não vaza entre requisições do SSR.
const pending = shallowRef<PendingConfirm | null>(null);

/**
 * Modal de confirmação no lugar do `window.confirm`. O `confirm()` abre a
 * modal do layout e resolve com `true` se a pessoa confirmar.
 */
export function useConfirmDialog() {
  function confirm(options: ConfirmOptions): Promise<boolean> {
    // Uma pergunta nova responde "não" à que estiver aberta.
    pending.value?.resolve(false);
    return new Promise((resolve) => {
      pending.value = { ...options, resolve };
    });
  }

  function settle(ok: boolean) {
    const current = pending.value;
    pending.value = null;
    current?.resolve(ok);
  }

  return { pending: readonly(pending), confirm, settle };
}
