/**
 * Tema da interface (escuro por padrão, claro opcional).
 *
 * O valor fica no atributo data-theme do <html>, que o script inline do
 * <head> (THEME_INIT_SCRIPT) já aplica antes da hidratação. O estado só é lido
 * do DOM depois de montar, para o HTML do servidor e o do cliente baterem.
 */
export function useTheme() {
  const theme = useState<Theme>("theme", () => "dark");

  function syncThemeColor() {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", THEME_COLORS[theme.value]);
  }

  function apply(next: Theme) {
    theme.value = next;
    const root = document.documentElement;
    if (next === "light") root.dataset.theme = "light";
    else delete root.dataset.theme;
    syncThemeColor();
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Sem localStorage (modo privado etc.): o tema vale só nesta visita.
    }
  }

  onMounted(() => {
    theme.value = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    syncThemeColor();
  });

  return {
    theme: readonly(theme),
    toggle: () => apply(theme.value === "light" ? "dark" : "light"),
  };
}
