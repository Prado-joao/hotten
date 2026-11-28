import type { H3Event } from "h3";

export async function getSpotifyToken(event: H3Event) {
  const { secure } = await requireUserSession(event);

  if (secure!.expiresAt && Date.now() < secure!.expiresAt - 60_000) {
    return secure!.accessToken;
  }

  const { clientId, clientSecret } = useRuntimeConfig(event).oauth.spotify;
  const data = await $fetch<{
    access_token: string;
    expires_in: number;
    refresh_token?: string;
  }>("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${clientId}:${clientSecret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: secure!.refreshToken,
    }).toString(),
  });

  await setUserSession(event, {
    secure: {
      accessToken: data.access_token,
      refreshToken: data.refresh_token ?? secure!.refreshToken,
      expiresAt: Date.now() + data.expires_in * 1000,
    },
  });

  return data.access_token;
}
