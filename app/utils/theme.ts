export type Theme = "dark" | "light";

/** Chave do localStorage com o tema escolhido. */
export const THEME_STORAGE_KEY = "hotten-theme";

/** Cor da barra do navegador (meta theme-color) em cada tema; igual a --hotten-bg. */
export const THEME_COLORS: Record<Theme, string> = {
  dark: "#07060B",
  light: "#F7F4FC",
};

/**
 * Script inline do <head>: aplica o tema salvo antes da primeira pintura,
 * para a página não piscar no tema escuro ao carregar no modo claro. A meta
 * theme-color vem depois dele no <head>; quem a atualiza é o useTheme.
 */
export const THEME_INIT_SCRIPT = `try{if(localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="light")document.documentElement.dataset.theme="light"}catch(e){}`;
