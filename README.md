# Soundprint

Retrospectiva musical do mês. Você faz login com sua conta do Spotify e o Soundprint mostra seus **artistas e músicas mais ouvidos** nas últimas semanas.

## Stack

- [Nuxt 4](https://nuxt.com) + [Vue 3](https://vuejs.org): frontend e SSR
- Node com [Nitro](https://nitro.build): servidor e rotas de API (embutido no Nuxt)
- [Tailwind CSS](https://tailwindcss.com) via `@nuxtjs/tailwindcss`
- [nuxt-auth-utils](https://github.com/atinux/nuxt-auth-utils): login OAuth com Spotify e sessão em cookie criptografado
- [pnpm](https://pnpm.io): gerenciador de pacotes

## Funcionalidades

### Atuais

- Login com Spotify (OAuth) com os escopos `user-read-email` e `user-top-read`
- Sessão do usuário com nome e foto de perfil, e botão de logout
- Endpoint que retorna os 10 artistas, as 10 músicas e os 10 álbuns mais ouvidos em um período: últimas 4 semanas, 6 meses ou 1 ano (`time_range` do Spotify)
- Tela da retrospectiva com as listas numeradas de top artistas, top músicas e top álbuns (três colunas no desktop, empilhadas no celular), com capa/foto e link para o Spotify
- Top 10 álbuns, calculado a partir das 50 músicas mais ouvidas do período, com pontuação ponderada pela posição de cada música
- Seletor de período em abas ("4 semanas", "6 meses" e "1 ano") que recarrega as listas automaticamente

### Planejadas

- **Card compartilhável**: imagem com o resumo do mês, pronta para postar em redes sociais
- **Integração com Last.fm**: usar o histórico de scrobbles como fonte de dados, além do Spotify
- **Histórico mensal**: salvar cada retrospectiva para comparar meses

## Como rodar localmente

### Pré-requisitos

- Node.js 20 ou superior
- pnpm
- Conta Spotify **Premium** (veja [Limitações do Spotify](#limitações-do-spotify))

### 1. Criar o app no Spotify for Developers

1. Acesse o [Spotify for Developers Dashboard](https://developer.spotify.com/dashboard) e clique em **Create app**.
2. Em **Redirect URIs**, adicione exatamente:
   ```
   http://127.0.0.1:3004/auth/spotify
   ```
   O Spotify não aceita `localhost` como Redirect URI, por isso o servidor de dev roda em `127.0.0.1:3004` (configurado em [nuxt.config.ts](nuxt.config.ts)).
3. Em **APIs used**, marque **Web API**.
4. Salve e copie o **Client ID** e o **Client Secret** em **Settings**.

### 2. Configurar as variáveis de ambiente

Copie o arquivo de exemplo e preencha os valores:

```bash
cp .env.example .env
```

| Variável | Descrição |
| --- | --- |
| `NUXT_OAUTH_SPOTIFY_CLIENT_ID` | Client ID do app no Spotify |
| `NUXT_OAUTH_SPOTIFY_CLIENT_SECRET` | Client Secret do app no Spotify |
| `NUXT_OAUTH_SPOTIFY_REDIRECT_URL` | Redirect URI cadastrada no Spotify: `http://127.0.0.1:3004/auth/spotify` |
| `NUXT_SESSION_PASSWORD` | Senha de no mínimo 32 caracteres usada para criptografar o cookie de sessão. Em dev, o nuxt-auth-utils gera uma automaticamente se estiver vazia. Em produção é obrigatória. |

Nunca faça commit do `.env`. Ele já está no `.gitignore`.

### 3. Instalar e rodar

```bash
pnpm install
pnpm dev
```

Acesse **http://127.0.0.1:3004** (use `127.0.0.1`, e não `localhost`, para que o cookie de sessão bata com a Redirect URI).

### Outros scripts

| Comando | O que faz |
| --- | --- |
| `pnpm build` | Build de produção |
| `pnpm preview` | Roda o build de produção localmente |
| `pnpm generate` | Gera a versão estática |

## Estrutura de pastas

```
soundprint/
├── app/
│   ├── app.vue                 # Página principal: login, saudação e logout
│   └── components/
│       ├── RankCard.vue        # Card de um item do ranking (altura fixa)
│       └── Retrospectiva.vue   # Abas de período e listas de artistas, músicas e álbuns
├── server/
│   ├── api/
│   │   └── top.get.ts          # GET /api/top: top artistas, músicas e álbuns
│   ├── routes/
│   │   └── auth/
│   │       └── spotify.get.ts  # GET /auth/spotify: fluxo OAuth do Spotify
│   └── utils/
│       ├── albums.ts           # rankAlbums: top de álbuns a partir das músicas
│       └── spotify.ts          # getSpotifyToken: token válido, renovado se expirado
├── shared/
│   └── types/
│       ├── auth.d.ts           # Tipos da sessão (User e SecureSessionData)
│       └── top.ts              # Tipos da resposta de /api/top (TopResponse e afins)
├── public/                     # Arquivos estáticos (favicon, robots.txt)
├── .claude/
│   └── commands/
│       └── commit.md           # Comando /commit do Claude Code
├── nuxt.config.ts              # Módulos e configuração do servidor de dev
└── .env.example                # Variáveis de ambiente necessárias
```

- **`app/`**: código do frontend Vue (o diretório `srcDir` padrão do Nuxt 4). Usa o composable `useUserSession()` do nuxt-auth-utils para ler a sessão.
- **`app/components/`**: componentes Vue auto-importados pelo Nuxt. O `Retrospectiva.vue` tem as abas de período, busca `/api/top?range=...` (recarregando ao trocar de aba) e exibe os rankings, com estados de carregamento e erro. O `RankCard.vue` é o card usado nas três listas: tem altura fixa e trunca textos longos (o texto completo aparece ao passar o mouse), para que todos os cards fiquem do mesmo tamanho.
- **`server/api/`**: endpoints de API do Nitro. Cada arquivo vira uma rota sob `/api`, e o sufixo `.get.ts` define o método HTTP.
- **`server/routes/auth/`**: rotas do servidor fora do prefixo `/api`. Aqui ficam os handlers OAuth, como `/auth/spotify`.
- **`server/utils/`**: funções auto-importadas pelo Nitro em todo o servidor. O `getSpotifyToken(event)` devolve o access token da sessão e o renova com o refresh token quando está expirado. O `rankAlbums(tracks, options)` é uma função pura que calcula o top de álbuns (veja [Como o top de álbuns é calculado](#como-o-top-de-álbuns-é-calculado)).
- **`.claude/commands/`**: comandos personalizados do Claude Code. O `/commit` atualiza a documentação e faz o commit das mudanças.
- **`shared/types/`**: tipos compartilhados entre app e servidor. O `auth.d.ts` estende o módulo `#auth-utils` para tipar `user` (dados públicos, visíveis no cliente) e `secure` (tokens, disponíveis só no servidor). O `top.ts` define os tipos da resposta de `/api/top`, usados pela rota e pelo componente (auto-importados pelo Nuxt).

## Rotas

### `GET /auth/spotify`

Inicia o login OAuth. Redireciona para a página de autorização do Spotify e, no retorno (callback na mesma URL), cria a sessão e redireciona para `/`.

A sessão guarda:

- `user`: `{ id, name, avatar }`, acessível no cliente
- `secure`: `{ accessToken, refreshToken }`, acessível apenas no servidor

Em caso de erro, o erro é registrado no console do servidor e o usuário é redirecionado para `/`.

### `GET /api/top`

Retorna os 10 artistas, as 10 músicas e os 10 álbuns mais ouvidos do usuário logado. Exige sessão e responde `401` sem login.

Query params:

| Parâmetro | Valores | Padrão | Descrição |
| --- | --- | --- | --- |
| `range` | `short_term`, `medium_term`, `long_term` | `short_term` | Período, repassado como `time_range` ao Spotify: cerca de 4 semanas, 6 meses ou 1 ano |

Um valor inválido em `range` responde `400`.

Exemplo: `GET /api/top?range=medium_term`

```json
{
  "artists": [
    {
      "name": "Nome do artista",
      "image": "https://i.scdn.co/image/...",
      "url": "https://open.spotify.com/artist/..."
    }
  ],
  "tracks": [
    {
      "name": "Nome da música",
      "artists": "Artista 1, Artista 2",
      "image": "https://i.scdn.co/image/...",
      "url": "https://open.spotify.com/track/..."
    }
  ],
  "albums": [
    {
      "name": "Nome do álbum",
      "artists": "Artista 1, Artista 2",
      "image": "https://i.scdn.co/image/...",
      "url": "https://open.spotify.com/album/...",
      "trackCount": 3
    }
  ]
}
```

#### Como o top de álbuns é calculado

O Spotify não tem um endpoint de top álbuns, então a rota busca as 50 músicas mais ouvidas do período (o máximo permitido) e agrupa por `album.id`:

- Cada música vale pontos pela posição: com 50 músicas, a 1ª vale 50, a 2ª vale 49 e assim por diante. A pontuação do álbum é a soma das suas músicas.
- Empates são decididos pelo número de músicas do álbum e, depois, pela melhor posição.
- Álbuns com menos de `MIN_TRACKS_PER_ALBUM` músicas (padrão `2`, em [server/utils/albums.ts](server/utils/albums.ts)) só entram para completar a lista quando não há álbuns suficientes. Isso evita que singles dominem o ranking. Use `1` para não filtrar.
- `trackCount` é quantas músicas do álbum estão entre as 50 mais ouvidas.

As 10 primeiras dessas 50 músicas formam a lista `tracks`, então a rota faz só duas chamadas ao Spotify.

### Rotas do nuxt-auth-utils

O módulo registra automaticamente:

- `GET /api/_auth/session`: retorna a sessão atual (sem os dados de `secure`)
- `DELETE /api/_auth/session`: encerra a sessão (usado pelo `clear()` do botão "Sair")

## Limitações do Spotify

- **Modo de desenvolvimento**: apps novos no Spotify ficam em *Development mode*. Nesse modo, o dono do app precisa ter conta **Premium**, e apenas **até 5 usuários** cadastrados manualmente em **User Management** no dashboard conseguem fazer login. Outros usuários recebem erro. Para liberar o acesso público é preciso solicitar a extensão de cota ao Spotify.
- **Expiração do token**: o access token do Spotify expira em 1 hora. O `getSpotifyToken` renova o token automaticamente com o `refreshToken` quando ele expira.
