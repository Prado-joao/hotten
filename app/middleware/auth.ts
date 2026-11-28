/** Páginas com `middleware: "auth"` exigem login; sem sessão, voltam para a inicial. */
export default defineNuxtRouteMiddleware(() => {
  const { loggedIn } = useUserSession();
  if (!loggedIn.value) return navigateTo("/");
});
