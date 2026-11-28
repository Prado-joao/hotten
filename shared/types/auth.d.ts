declare module "#auth-utils" {
  interface User {
    id: string;
    name: string;
    avatar?: string;
  }

  interface SecureSessionData {
    accessToken: string;
    refreshToken: string;
    expiresAt: number;
  }
}

export {};
