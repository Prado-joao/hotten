export default defineOAuthSpotifyEventHandler({
  config: {
    scope: ["user-read-email", "user-top-read"],
  },
  async onSuccess(event, { user, tokens }) {
    await setUserSession(event, {
      user: {
        id: user.id,
        name: user.display_name ?? user.id,
        avatar: user.images?.[0]?.url,
      },
      secure: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
      },
    });
    return new Response(null, { status: 302, headers: { Location: "/" } });
  },
  onError(event, error) {
    console.error("Erro no login do Spotify:", error);
    return new Response(null, { status: 302, headers: { Location: "/" } });
  },
});
