# Hotten

Monte o card da sua trilha sonora: escolha seus artistas, músicas ou álbuns favoritos, coloque na ordem e gere uma imagem pronta para compartilhar.

> Seu top 10, do seu jeito.

**Estado atual:** o app publica só o **Monte seu card**. A retrospectiva com dados do Spotify está pronta no código, mas escondida por uma chave. Veja [Spotify desligado](#spotify-desligado).

## Por que o Hotten existe

O Spotify mostra estatísticas musicais semana a semana, mas só de artistas e músicas. Não existe mais uma visão mensal, e a retrospectiva anual só aparece uma vez por ano, no fim de dezembro. Para quem gosta de acompanhar e compartilhar o próprio gosto musical, fica faltando um meio-termo.

Eu sou um desses usuários. Sentia falta de ver e compartilhar o que mais ouvi no mês, incluindo os álbuns, e foi daí que nasceu o Hotten.

**O que o Hotten resolve:**

- **Retrospectiva quando você quiser**: últimas 4 semanas, 6 meses ou 1 ano, sem esperar o fim do ano.
- **Álbuns também**: além de artistas e músicas, mostra os álbuns mais ouvidos, calculados a partir das suas músicas.
- **Card para compartilhar**: gera uma imagem pronta para stories ou feed.
- **Monte seu card**: mesmo sem conectar o Spotify, qualquer pessoa pode montar o próprio top 10 de artistas, músicas ou álbuns e compartilhar.

## Stack

- [Nuxt 4](https://nuxt.com) + [Vue 3](https://vuejs.org): frontend e SSR
- Node com [Nitro](https://nitro.build): servidor e rotas de API (embutido no Nuxt)
- [Cloudflare Workers](https://developers.cloudflare.com/workers/): hospedagem, com o preset `cloudflare_module` do Nitro e o [Wrangler](https://developers.cloudflare.com/workers/wrangler/)
- [Tailwind CSS](https://tailwindcss.com) via `@nuxtjs/tailwindcss`
- [@nuxt/icon](https://nuxt.com/modules/icon) com `@iconify-json/lucide` para ícones Lucide locais
- [nuxt-auth-utils](https://github.com/atinux/nuxt-auth-utils): login OAuth com Spotify e sessão em cookie criptografado
- [html-to-image](https://github.com/bubkoo/html-to-image): gera o PNG do card de compartilhamento no navegador
- [@nuxt/fonts](https://fonts.nuxt.com): baixa e serve as fontes de marca e interface configuradas no Nuxt
- [Design system Hotten](assets/css/hotten-theme.css): tokens de cor, tipografia, espaçamento, raios e componentes
- [API do Deezer](https://developers.deezer.com/api): busca de artistas, músicas e álbuns no "Monte seu card" (API pública, sem chave)
- [pnpm](https://pnpm.io): gerenciador de pacotes
- [ESLint](https://eslint.org) via [@nuxt/eslint](https://eslint.nuxt.com): lint do código

## Identidade visual e ícones

- [assets/css/hotten-theme.css](assets/css/hotten-theme.css) concentra a paleta, tipografia, escala de espaçamento, raios e classes de botões, abas e cards. O arquivo é importado pelo [nuxt.config.ts](nuxt.config.ts).
- As cores da paleta viram classes do Tailwind no [tailwind.config.ts](tailwind.config.ts). Use elas em vez das cores padrão do Tailwind (`zinc`, `gray` etc.):

  | Classe | Token | Uso |
  | --- | --- | --- |
  | `bg-base` | `--hotten-bg` | Fundo da página |
  | `bg-surface` | `--hotten-surface` | Cards, menus e dropdowns |
  | `bg-raised` | `--hotten-border` | Botões, chips e hover sobre a superfície |
  | `border-line`, `ring-line` | `--hotten-border` | Contornos e divisores |
  | `text-fg` | `--hotten-text-primary` | Texto principal |
  | `text-muted` | `--hotten-text-secondary` | Descrições e legendas |
  | `text-subtle` | `--hotten-text-subtle` | Dicas e metadados discretos |
  | `*-brand-violet`, `*-brand-magenta`, `*-brand-orange` | `--hotten-violet` etc. | Destaques |

  As classes leem as variáveis CSS, então não aceitam o modificador de opacidade (`bg-surface/50`).
- **Temas escuro e claro.** O escuro é o padrão. O claro vale quando o `<html>` tem `data-theme="light"` e só troca os valores dos tokens, então as classes acima funcionam nos dois temas sem mudança. Regras:
  - O gradiente é o mesmo nos dois temas; só o texto sobre ele muda. Texto sobre o gradiente ou sobre um destaque sólido usa `--hotten-on-accent` (`#07060B` no escuro, branco no claro), nunca `--hotten-bg`.
  - Magenta e laranja em texto usam `--hotten-magenta-text` e `--hotten-orange-text`, que no tema claro são mais escuros para manter o contraste mínimo (WCAG AA). As classes `hotten-text-magenta`, `hotten-text-orange` e `hotten-error` já fazem isso.
  - `.hotten-theme-dark` fixa o tema escuro num trecho da página. O `ShareCard`, o `FavoritesCard` e o letreiro animado (`GlowingWordmark`) usam essa classe, para a imagem exportada e o Hero saírem iguais em qualquer tema.
  - `.hotten-show-dark` e `.hotten-show-light` mostram um elemento só em um dos temas (ex.: os ícones de lua e sol do botão de tema).
  - Variantes do Tailwind: `light:` aplica a classe só no tema claro, e `dark:` só no escuro. As duas seguem o botão de tema (`data-theme`), não a preferência do sistema operacional.
  - Logo da navbar: o ícone é igual nos dois temas. A palavra é o componente `HottenWordmark.vue` (SVG embutido com `fill="currentColor"`), e a cor vem da classe `hotten-logo` do link: `#F5F0FF` no escuro e `#07060B` no claro.
  - Hero da home: continua escuro nos dois temas e é um painel com cantos arredondados (`rounded-3xl`). No claro, ele perde o degradê que o funde com a página.
  - Container: a navbar e o conteúdo de todas as páginas (home, retrospectiva, Monte seu card e Compartilhar) usam o mesmo wrapper (`mx-auto max-w-7xl px-6 md:px-8`), para o conteúdo começar na mesma linha do logo. Use esse wrapper em páginas novas.
  - Barras de rolagem: a da página segue o tema; listas e menus roláveis usam a classe `hotten-scroll` para ter a mesma barra.
- [public/brand/hotten-icon.svg](public/brand/hotten-icon.svg) é o ícone vetorial-matriz, com cantos arredondados. As versões raster ficam em `hotten-icon-1024.png`, `apple-touch-icon.png` (180 px), `favicon-64.png`, `favicon-32.png` e `favicon-16.png`; [public/favicon.ico](public/favicon.ico) reúne 16, 32 e 64 px.
- Os lockups horizontais e empilhados, escuros, claros e monocromáticos também ficam em `public/brand/`. O horizontal monocromático exibe apenas o wordmark, sem o símbolo.
- [public/site.webmanifest](public/site.webmanifest) e o `head` do Nuxt apontam para esses tamanhos e definem o tema escuro da aplicação.
- Os ícones da interface usam a coleção Lucide pelo componente `Icon` de `@nuxt/icon`; SVGs da marca são ativos de identidade, não ícones de interface.

## Spotify desligado

A constante `SPOTIFY_ENABLED`, em [shared/utils/features.ts](shared/utils/features.ts), liga e desliga tudo que depende do Spotify. Ela está em `false`. Nenhum código do Spotify foi apagado.

**Contexto:** no modo de desenvolvimento do Spotify, só até 5 usuários cadastrados conseguem entrar (veja [Limitações do Spotify](#limitações-do-spotify)).

| Parte | Com a chave desligada | Com a chave ligada |
| --- | --- | --- |
| `/` | Sempre a página de apresentação, gerada no build (`prerender`) | Apresentação ou, com login, a retrospectiva |
| `/demo`, `/demo/**` e `/compartilhar` | Redirecionam para `/montar` (`routeRules`) | Funcionam normalmente |
| `GET /auth/spotify` e `GET /api/top` | Respondem `404` ([server/middleware/spotify-disabled.ts](server/middleware/spotify-disabled.ts)) | Funcionam normalmente |
| Sessão (`auth.loadStrategy`) | `"none"`: nenhuma página chama `/api/_auth/session` | `"server-first"` |
| Navbar | Logo, "Monte seu card" e botão de tema | Também o login ou o menu do usuário |
| Botões da apresentação | "Montar meu card" | "Entrar com Spotify" e "Ver demonstração" |
| Rodapé | "Dados de música fornecidos por Deezer." | "Dados de música fornecidos por Spotify e Deezer." |

Desligado, o app não precisa de nenhuma variável de ambiente.

**Para religar:**

1. Troque `SPOTIFY_ENABLED` para `true` em `shared/utils/features.ts`.
2. Configure as quatro variáveis de ambiente (veja [Configurar as variáveis de ambiente](#2-configurar-as-variáveis-de-ambiente)) e, em produção, cadastre a Redirect URI do domínio no Spotify.
3. Reinicie o `pnpm dev` ou gere um novo build: o `nuxt.config.ts` lê a chave na inicialização.
4. Se quiser citar a retrospectiva na apresentação, ajuste os textos de `LandingPage.vue`, do `home-seo.ts` e do `site.webmanifest`. Eles falam só do Monte seu card e não dependem da chave.

## Funcionalidades

### Atuais

Os itens marcados com 🔒 estão escondidos enquanto `SPOTIFY_ENABLED` estiver desligada (veja [Spotify desligado](#spotify-desligado)).

- 🔒 Login com Spotify (OAuth) com os escopos `user-read-email` e `user-top-read`
- 🔒 Sessão do usuário com nome e foto de perfil
- Navbar fixa em todas as páginas: lockup horizontal estático da marca à esquerda (24 px no celular, 32 px em telas maiores) e, à direita, o link "Monte seu card" e o botão de tema (lua/sol). 🔒 Também "Entrar com Spotify" ou a foto do usuário com menu
- Página de apresentação voltada ao Monte seu card: wordmark animado "Hotten" somente no Hero (veja [Wordmark animado](#wordmark-animado)), prévia do `FavoritesCard` com álbuns fictícios, "Como funciona" em 3 passos, destaques e o botão "Montar meu card"
- Identidade visual centralizada em `assets/css/hotten-theme.css`, com paleta escura violeta/magenta/laranja, fontes de interface, botões, abas, cards e regras de contraste
- Rodapé em todas as páginas (layout padrão): "Feito por João Prado", com link para o GitHub, e a linha "Dados de música fornecidos por Deezer." (com o Spotify ligado, "Spotify e Deezer")
- Título e descrição próprios em cada página (veja [Páginas](#páginas))
- Página de erro com o visual do app, para endereços que não existem (404) e outros erros, com o botão "Voltar ao início"
- **Modo claro**: o botão de lua/sol da navbar alterna entre o tema escuro (padrão) e o claro. A escolha fica salva no navegador (`localStorage`) e um script no `<head>` a aplica antes da primeira pintura, sem piscar. Os cards exportados como imagem continuam escuros
- Ícones de interface em traço fino da coleção Lucide por `@nuxt/icon`; ícone, lockups e favicons da marca ficam em `public/brand/`
- **Monte seu card** (`/montar`, sem login): escolha um tipo (álbuns, músicas ou artistas), busque no Deezer, monte uma lista de até 10 itens sem repetição, reordene (o 1º é o favorito), edite o título e baixe ou compartilhe o card. A montagem fica só na tela: recarregar a página começa do zero. Busca por [Deezer](https://www.deezer.com)
- 🔒 **Modo demonstração** (`/demo` e `/demo/compartilhar`): a retrospectiva e o card com dados fictícios fixos e imagens geradas, sem login e sem chamar o Spotify. Nessas rotas a navbar ignora a sessão real e mostra o avatar genérico do "Visitante" com o botão "Entrar com Spotify"
- 🔒 Endpoint que retorna, numa única requisição, os 10 artistas, as 10 músicas e os 10 álbuns mais ouvidos nos três períodos: últimas 4 semanas, 6 meses e 1 ano (`time_range` do Spotify)
- 🔒 Cache no servidor por usuário, válido por 6 horas
- 🔒 Tela da retrospectiva com as listas numeradas de top artistas, top músicas e top álbuns (três colunas no desktop, empilhadas no celular), com capa/foto e link para o Spotify
- 🔒 Top 10 álbuns, calculado a partir das 50 músicas mais ouvidas do período, com pontuação ponderada pela posição de cada música
- 🔒 Seletor de período em abas ("4 semanas", "6 meses" e "1 ano"): a troca é instantânea, sem nova requisição
- 🔒 Indicação de quando os dados foram buscados ("Atualizado há X minutos") e botão "Atualizar", que busca dados novos ignorando o cache sem apagar a tela
- 🔒 **Card compartilhável** (página `/compartilhar`): card no estilo "Wrapped" com nome e foto do usuário, top 5 artistas, top 5 músicas e o álbum nº 1, nos formatos stories (1080×1920) e quadrado (1080×1080). Prévia reduzida na tela, botão "Baixar imagem" (PNG no tamanho real) e, no celular, botão "Compartilhar" nativo (Web Share API)

### Planejadas

- **Integração com Last.fm**: usar o histórico de scrobbles como fonte de dados, além do Spotify
- **Histórico mensal**: salvar cada retrospectiva para comparar meses

## Como rodar localmente

### Pré-requisitos

- Node.js 24 (24.15 ou superior; veja `engines` no [package.json](package.json))
- pnpm 12 (versão exata em `packageManager` no [package.json](package.json))
- Só com o Spotify ligado: conta Spotify **Premium** (veja [Limitações do Spotify](#limitações-do-spotify))

Com o [Spotify desligado](#spotify-desligado), que é o padrão, pule os passos 1 e 2.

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

Todas são usadas só com o Spotify ligado:

| Variável | Descrição |
| --- | --- |
| `NUXT_OAUTH_SPOTIFY_CLIENT_ID` | Client ID do app no Spotify |
| `NUXT_OAUTH_SPOTIFY_CLIENT_SECRET` | Client Secret do app no Spotify |
| `NUXT_OAUTH_SPOTIFY_REDIRECT_URL` | Redirect URI cadastrada no Spotify: `http://127.0.0.1:3004/auth/spotify` |
| `NUXT_APP_SECRET` | Segredo de no mínimo 32 caracteres usado para criptografar o cookie de sessão (gere com `openssl rand -base64 32`). Em dev, o Nuxt gera um automaticamente se estiver vazio. Em produção é obrigatório: sem ele, `GET /api/top` responde `500`. O `NUXT_SESSION_PASSWORD`, usado por versões antigas do nuxt-auth-utils, é ignorado. |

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
| `pnpm build` | Build de produção para o Cloudflare Workers, em `.output/` |
| `pnpm preview` | Roda localmente o último build, sem gerar outro |
| `pnpm preview:cf` | Gera o build e o roda com `wrangler dev`, no mesmo runtime do Cloudflare |
| `pnpm generate` | Gera a versão estática |
| `pnpm lint` | Verifica o código com o ESLint (`pnpm lint --fix` corrige o que for automático) |
| `pnpm typecheck` | Verifica os tipos do projeto com `vue-tsc` (`nuxt typecheck`) |

### Integração contínua

O workflow [.github/workflows/ci.yml](.github/workflows/ci.yml) roda `pnpm lint`, `pnpm typecheck` e `pnpm build` em todo pull request e em todo push na `main`. Ele não usa segredos.

## Deploy no Cloudflare

O app roda no Cloudflare Workers. O Worker se chama `hotten` e é configurado em dois arquivos:

- [nuxt.config.ts](nuxt.config.ts): preset `cloudflare_module` do Nitro, com `deployConfig` e `nodeCompat`. `/` e `/montar` são geradas no build e servidas como arquivos estáticos; o Worker responde às demais rotas (`/api/search`, `/api/image` e os redirecionamentos).
- [wrangler.json](wrangler.json): nome do Worker, `compatibility_date`, logs (`observability`) e `previews`, vazio, mas exigido pelo `wrangler preview`, que o Cloudflare roda em cada PR. Não defina `main` nem `assets` nele: o Nitro gera os dois.
- No build, o Nitro junta os dois em `.output/server/wrangler.json` e cria `.wrangler/deploy/config.json`, que aponta para ele. Por isso o `wrangler` funciona da raiz, sem parâmetros, mas só depois de um build.

Ao mudar a data de compatibilidade, troque `compatibilityDate` no `nuxt.config.ts` e `compatibility_date` no `wrangler.json` juntos.

### Testar antes de publicar

```bash
pnpm preview:cf
```

Abra o endereço mostrado (por padrão, http://localhost:8787) **em um navegador** e veja o console: o servidor pode responder `200` mesmo quando a tela quebra. Confira a página inicial, uma busca em `/montar` e o download do card com todas as capas.

### Publicar

```bash
pnpm exec wrangler login   # só na primeira vez
pnpm build
pnpm exec wrangler deploy
```

Com o [Spotify desligado](#spotify-desligado), não há variáveis nem segredos para configurar. Com ele ligado, cadastre cada variável da [tabela](#2-configurar-as-variáveis-de-ambiente) com `pnpm exec wrangler secret put <NOME>`, usando em `NUXT_OAUTH_SPOTIFY_REDIRECT_URL` o endereço de produção.

O repositório é público: `.env`, `.dev.vars` e `.wrangler` ficam no `.gitignore` e nunca devem ir para um commit.

## Estrutura de pastas

```
hotten/
├── app/
│   ├── app.vue                 # Raiz: layout + página atual
│   ├── error.vue               # Página de erro: 404 e demais erros, com botão para voltar ao início
│   ├── layouts/
│   │   └── default.vue         # Navbar, conteúdo da página, rodapé e modal de confirmação
│   ├── pages/
│   │   ├── index.vue           # /: apresentação ou, com o Spotify ligado e login, retrospectiva
│   │   ├── compartilhar.vue    # /compartilhar: card com os dados reais (exige login)
│   │   ├── montar.vue          # /montar: Monte seu card (busca, lista e card)
│   │   └── demo/
│   │       ├── index.vue       # /demo: retrospectiva com dados de exemplo
│   │       └── compartilhar.vue # /demo/compartilhar: card com dados de exemplo
│   ├── components/             # Auto-importados; a pasta só organiza (pathPrefix: false)
│   │   ├── app/                # Moldura do app, usada em todas as páginas
│   │   │   ├── AppNavbar.vue   # Navbar fixa, menu do usuário e faixa do modo demonstração
│   │   │   ├── AppFooter.vue   # Rodapé com autoria e fontes dos dados
│   │   │   ├── ConfirmDialog.vue # Modal de confirmação (montada uma vez no layout)
│   │   │   ├── HottenWordmark.vue # Palavra "Hotten" em SVG embutido; a cor vem do elemento pai
│   │   │   ├── SpotifyLoginButton.vue # Botão "Entrar com Spotify" (navegação para /auth/spotify)
│   │   │   └── ThemeToggle.vue # Botão que alterna entre os modos escuro e claro
│   │   ├── ui/                 # Peças genéricas da identidade visual (prefixo Ui)
│   │   │   ├── UiButton.vue    # Botão ou link: variante (primary, secondary, text) e tamanho (sm, md, lg)
│   │   │   ├── UiContainer.vue # Container padrão das páginas (mx-auto max-w-7xl px-6 md:px-8)
│   │   │   ├── UiField.vue     # Rótulo + controle empilhados
│   │   │   ├── UiIconButton.vue # Botão redondo só com ícone (aria-label obrigatório)
│   │   │   ├── UiPageHeader.vue # Título da página, descrição e ações
│   │   │   ├── UiTabs.vue      # Abas de opção (período, formato, tipo)
│   │   │   └── UiThumb.vue     # Imagem com reserva quando falta ou não carrega
│   │   ├── landing/            # Página de apresentação
│   │   │   ├── LandingPage.vue # Hero, destaque, "Como funciona", destaques e chamada final
│   │   │   ├── LandingSection.vue # Seção com divisor e título centralizado
│   │   │   ├── LandingCta.vue  # "Montar meu card" ou, com o Spotify ligado, "Entrar com Spotify" + "Ver demonstração"
│   │   │   └── GlowingWordmark.vue # Wordmark animado do Hero (canvas)
│   │   ├── recap/              # Retrospectiva
│   │   │   ├── Recap.vue       # Tela da retrospectiva: cabeçalho, abas de período e rankings
│   │   │   ├── RankList.vue    # Coluna de ranking (título + lista de RankCard)
│   │   │   ├── RankCard.vue    # Card de um item do ranking (altura fixa)
│   │   │   └── RecapDataState.vue # Carregando / erro / conteúdo dos dados da retrospectiva
│   │   ├── card/               # Cards exportados como imagem e a tela de exportação
│   │   │   ├── ShareCard.vue   # Card da retrospectiva no tamanho real da imagem
│   │   │   ├── FavoritesCard.vue # Card do Monte seu card (nº 1 em destaque e lista)
│   │   │   ├── CardFrame.vue   # Moldura comum: tamanho do formato, fundo, tema escuro e rodapé da marca
│   │   │   ├── CardLabel.vue   # Rótulo de seção dos cards ("Top artistas", "Nº 1")
│   │   │   ├── CardRankRow.vue # Linha numerada dos cards (posição, capa, título, subtítulo)
│   │   │   ├── CardPreview.vue # Prévia reduzida de um card no tamanho real
│   │   │   ├── CardExportPanel.vue # Formato, "Baixar imagem" e "Compartilhar"
│   │   │   └── ShareStudio.vue # Tela de compartilhamento (/compartilhar e /demo/compartilhar)
│   │   └── builder/            # Monte seu card
│   │       ├── SearchCombobox.vue # Campo de busca com resultados em dropdown (combobox acessível)
│   │       └── FavoriteListItem.vue # Item da lista: posição, capa, nome, subir, descer e remover
│   ├── composables/
│   │   ├── use-card-builder.ts # useCardBuilder: estado do Monte seu card (tipo, itens, título, formato; só em memória)
│   │   ├── use-card-export.ts  # useCardExport: gerar, baixar e compartilhar o PNG de um card
│   │   ├── use-card-search.ts  # useCardSearch: busca no Deezer com espera e cancelamento; MIN_QUERY_LENGTH
│   │   ├── use-card-studio.ts  # useCardStudio: liga o <CardPreview ref="preview"> ao useCardExport
│   │   ├── use-confirm-dialog.ts # useConfirmDialog: abre a modal de confirmação e devolve a resposta
│   │   ├── use-recap-data.ts   # useRecapData: dados reais ou do demo; useDemoMode
│   │   ├── use-theme.ts        # useTheme: tema atual (escuro/claro), alternar e salvar a escolha
│   │   └── use-updated-label.ts # useUpdatedLabel: texto "Atualizado há X minutos"
│   ├── middleware/
│   │   └── auth.ts             # Exige login; sem sessão, redireciona para /
│   └── utils/
│       ├── brand-font.ts       # BRAND_FONT: fonte da marca (família, peso e reserva)
│       ├── card-types.ts       # CARD_TYPES: tipos do Monte seu card (rótulo, título padrão)
│       ├── glow-ribbons.ts     # createGlowRibbons: efeito de faixas de luz em canvas 2D
│       ├── format-fans.ts      # formatFans: número de fãs por extenso ("1,2 mi de fãs")
│       ├── home-seo.ts         # HOME_TITLE e HOME_DESCRIPTION: título e descrição da página inicial e padrão do app
│       ├── periods.ts          # PERIODS e getPeriod: períodos com rótulo da aba e texto por extenso
│       ├── share-formats.ts    # SHARE_FORMATS e getShareFormat: formatos do card (stories e quadrado)
│       ├── slugify.ts          # slugify: texto em slug para nomes de arquivo
│       └── theme.ts            # Theme, THEME_COLORS e o script do <head> que aplica o tema salvo
├── server/
│   ├── middleware/
│   │   └── spotify-disabled.ts # 404 nas rotas do Spotify com SPOTIFY_ENABLED desligada
│   ├── api/
│   │   ├── image.get.ts        # GET /api/image: proxy das imagens do Spotify e do Deezer
│   │   ├── search.get.ts       # GET /api/search: busca no Deezer
│   │   └── top.get.ts          # GET /api/top: top artistas, músicas e álbuns
│   ├── routes/
│   │   └── auth/
│   │       └── spotify.get.ts  # GET /auth/spotify: fluxo OAuth do Spotify
│   └── utils/
│       ├── albums.ts           # rankAlbums: top de álbuns a partir das músicas
│       ├── cache-key.ts        # cacheKeyPart: trecho seguro de chave de cache
│       └── spotify-token.ts    # getSpotifyToken: token válido, renovado se expirado
├── shared/
│   ├── types/
│   │   ├── auth.d.ts           # Tipos da sessão (User e SecureSessionData)
│   │   ├── search.ts           # Tipos da busca (SearchType, SearchResult, SearchResponse)
│   │   └── top.ts              # Tipos da resposta de /api/top (TopResponse e afins) e RecapUser
│   └── utils/
│       ├── features.ts         # SPOTIFY_ENABLED: liga e desliga tudo que depende do Spotify
│       └── demo-data.ts        # DEMO_USER e DEMO_TOP: dados fictícios do modo demonstração
├── assets/
│   └── css/
│       └── hotten-theme.css    # Tokens e estilos compartilhados da identidade visual
├── public/
│   ├── brand/                 # Ícone, lockups e favicons Hotten
│   ├── favicon.ico            # Favicon em múltiplos tamanhos
│   ├── robots.txt
│   └── site.webmanifest       # Nome, cores e ícones instaláveis
├── .github/
│   └── workflows/
│       └── ci.yml              # CI: lint, typecheck e build
├── .claude/
│   └── commands/
│       └── commit.md           # Comando /commit do Claude Code
├── eslint.config.mjs           # Configuração do ESLint (regras do @nuxt/eslint)
├── nuxt.config.ts              # Módulos, fonte da marca, rotas, preset do Cloudflare e servidor de dev
├── wrangler.json               # Worker do Cloudflare: nome, data de compatibilidade, logs e previews
├── tailwind.config.ts          # Cores da paleta e classe font-brand (fonte da marca)
└── .env.example                # Variáveis de ambiente necessárias
```

- **`app/`**: código do frontend Vue (o diretório `srcDir` padrão do Nuxt 4). Usa o composable `useUserSession()` do nuxt-auth-utils para ler a sessão.
- **`app/pages/`**: páginas do Nuxt. Cada arquivo vira uma URL; o nome segue o português da interface (ex.: `compartilhar.vue` → `/compartilhar`).
- **`app/layouts/`**: layouts do Nuxt. O `default` coloca a navbar acima de todas as páginas.
- **`app/composables/`**: composables auto-importados. O `useRecapData()` devolve os dados da retrospectiva (usuário, rankings, estado de carregamento e a função "Atualizar"): nas rotas sob `/demo` usa os dados fixos de `shared/utils/demo-data.ts`, e nas demais busca `/api/top`. Assim `Recap.vue` e `ShareStudio.vue` são os mesmos nas duas versões. O `useCardBuilder()` guarda o estado do Monte seu card, e o `useCardExport()` gera o PNG de qualquer card e cuida de "Baixar imagem" e "Compartilhar" (usado em `/compartilhar` e `/montar`).
- **`app/middleware/`**: middlewares de rota. O `auth` é usado com `definePageMeta({ middleware: "auth" })` nas páginas que exigem login.
- **`app/utils/`**: constantes e funções do frontend, auto-importadas pelo Nuxt.
- **`app/components/`**: componentes Vue auto-importados pelo Nuxt, em pastas por assunto. Com `pathPrefix: false` (no [nuxt.config.ts](nuxt.config.ts)), a pasta só organiza: o nome do componente é o nome do arquivo (`ui/UiButton.vue` → `<UiButton>`).
  - **Antes de escrever marcação nova, use as peças de `ui/`:** `UiContainer` (largura e margens da página), `UiButton` (todo botão ou link com cara de botão), `UiIconButton`, `UiField`, `UiTabs`, `UiThumb` (toda capa, foto ou avatar) e `UiPageHeader`. Se um trecho de marcação aparece em dois lugares, ele vira componente.
  - `Recap.vue` é a tela da retrospectiva: carrega os dados uma vez com `useRecapData()`, troca de período só no front e monta as três colunas com `RankList`. Também mostra há quanto tempo os dados foram buscados (`useUpdatedLabel`) e o botão "Atualizar" (`/api/top?refresh=true`), que mantém os dados antigos na tela até os novos chegarem. O `RankCard.vue` tem altura fixa e trunca textos longos (o texto completo aparece ao passar o mouse), para que todos os cards fiquem do mesmo tamanho. O `RecapDataState` mostra "Carregando..." ou o erro, e o conteúdo quando os dados chegam.
  - `ShareCard.vue` e `FavoritesCard.vue` são renderizados no tamanho real (1080 px de largura), e as telas só os reduzem com `transform: scale`. Os dois usam o `CardFrame` (tamanho, fundo, tema escuro fixo e rodapé da marca), o `CardLabel` e o `CardRankRow`. As imagens usam `UiThumb` com `crossorigin`, exigido pela geração do PNG.
  - `CardPreview.vue` mostra um card reduzido, escalado para caber na largura disponível (até um máximo), e expõe o elemento no tamanho real para gerar a imagem. Nas páginas, o `useCardStudio(format, { fileName, key, shareTitle })` liga o `<CardPreview ref="preview">` ao `useCardExport` e devolve `size` e `exporter`, que vão para o `CardExportPanel` (formato, baixar e compartilhar). O `ShareStudio.vue` é a tela de compartilhamento usada em `/compartilhar` e `/demo/compartilhar`.
  - `ConfirmDialog.vue` fica montada uma vez no layout e abre quando alguém chama `useConfirmDialog().confirm({ title, message })`, que devolve uma promessa com `true` ou `false`. Use no lugar do `window.confirm`.
- **`server/api/`**: endpoints de API do Nitro. Cada arquivo vira uma rota sob `/api`, e o sufixo `.get.ts` define o método HTTP.
- **`server/routes/auth/`**: rotas do servidor fora do prefixo `/api`. Aqui ficam os handlers OAuth, como `/auth/spotify`.
- **`server/utils/`**: funções auto-importadas pelo Nitro em todo o servidor. O `getSpotifyToken(event)` devolve o access token da sessão e o renova com o refresh token quando está expirado. O `cacheKeyPart(valor)` transforma valores livres (ID de usuário, termo de busca) em chaves de cache seguras. O `rankAlbums(tracks, options)` é uma função pura que calcula o top de álbuns (veja [Como o top de álbuns é calculado](#como-o-top-de-álbuns-é-calculado)).
- **`.claude/commands/`**: comandos personalizados do Claude Code. O `/commit` atualiza a documentação e faz o commit das mudanças.
- **`shared/types/`**: tipos compartilhados entre app e servidor. O `auth.d.ts` estende o módulo `#auth-utils` para tipar `user` (dados públicos, visíveis no cliente) e `secure` (tokens, disponíveis só no servidor). O `top.ts` define os tipos da resposta de `/api/top` e o `search.ts`, os da busca, usados pelas rotas e pelos componentes (auto-importados pelo Nuxt).

## Páginas

Com o [Spotify desligado](#spotify-desligado), `/` mostra sempre a apresentação, e `/compartilhar`, `/demo` e `/demo/compartilhar` redirecionam para `/montar`.

| Caminho | Login | O que faz |
| --- | --- | --- |
| `/` | Não | Deslogado: apresentação do app. Logado: a retrospectiva, com o botão "Compartilhar card" |
| `/compartilhar` | Sim | Escolha de período e formato, prévia do card, "Baixar imagem" e, no celular, "Compartilhar" nativo. Sem sessão, redireciona para `/` |
| `/montar` | Não | Monte seu card: tipo, título, busca no Deezer, lista de até 10 itens e o card com download e compartilhamento |
| `/demo` | Não | Retrospectiva com dados de exemplo e a faixa "Modo demonstração" |
| `/demo/compartilhar` | Não | A mesma tela de `/compartilhar`, com o card dos dados de exemplo |

### Títulos

Cada página define o próprio título (aba do navegador) e a descrição com `useSeoMeta`. Página nova: siga o formato "Nome da página | Hotten".

| Caminho | Título |
| --- | --- |
| `/` | Hotten \| Monte o card da sua trilha sonora |
| `/montar` | Monte seu card \| Hotten |
| `/compartilhar` | Compartilhar \| Hotten |
| `/demo` | Demonstração \| Hotten |
| `/demo/compartilhar` | Compartilhar demonstração \| Hotten |
| Endereço que não existe (404) | Página não encontrada \| Hotten |
| Outros erros | Algo deu errado \| Hotten |

O título da página inicial, em [app/utils/home-seo.ts](app/utils/home-seo.ts), também é o padrão do app no `nuxt.config.ts`.

### Monte seu card

A página `/montar` não exige login e usa a busca do [Deezer](https://www.deezer.com) (via `GET /api/search`):

- **Tipo:** um por card (álbuns, músicas ou artistas). Trocar de tipo limpa a lista e o título, que volta ao padrão do novo tipo; se houver itens ou título digitado, pede confirmação antes numa modal centralizada.
- **Busca:** dispara 350 ms depois da última tecla, a partir de 2 caracteres; uma busca nova cancela a anterior. Os resultados abrem num dropdown sobreposto logo abaixo do campo (`SearchCombobox`), sem empurrar a página, com rolagem interna. A altura máxima é o espaço visível abaixo do campo (medido com `visualViewport`, que desconta o teclado do celular), limitada a 320 px no desktop; no celular, tocar no campo rola a página para deixá-lo logo abaixo da navbar. Ele continua aberto ao adicionar itens, para adicionar vários seguidos; ao adicionar o 10º, fecha e tira o foco do campo (o teclado do celular fecha). Também fecha com Esc, ao limpar o campo, pelo botão ✕ (que devolve o foco ao campo) ou com um toque fora, que também tira o foco do campo. Só um foco pedido pela pessoa (toque no campo ou no rótulo, ou Tab) reabre o dropdown e rola a página: focos disparados pelo navegador, como o do Safari no iOS ao reajustar a página, são ignorados. Ao abrir, a lista começa no topo, com o primeiro item disponível destacado. Itens que já estão na lista mostram "Remover" (botão secundário) em vez de "Adicionar". Setas ↑ ↓ movem a seleção, e Enter adiciona o item ou, se ele já está na lista, remove. Segue o padrão de combobox do WAI-ARIA (`role="combobox"`, `aria-expanded`, `role="listbox"` e `aria-activedescendant`). Nos artistas, cada resultado mostra o número de fãs no Deezer (ex.: "1,2 mi de fãs"), para diferenciar artistas com o mesmo nome.
- **Lista:** até 10 itens, sem repetição (pelo ID do Deezer). O 1º é o favorito e aparece em destaque no card. Dá para subir, descer e remover cada item. Com a lista cheia, um aviso perto do contador pede para remover um item antes de adicionar outro.
- **Título:** o campo começa vazio e mostra o título padrão do tipo (ex.: "Meus 10 álbuns favoritos"); vazio, o card usa esse padrão.
- **Sem persistência:** tipo, título, itens e formato ficam só em memória. Recarregar ou sair da página volta tudo ao padrão (álbuns, título padrão, stories, lista vazia). As chaves que versões anteriores gravavam no `localStorage` (`hotten:card-builder:v1` e `soundprint:card-builder:v1`) são apagadas quando a página abre.
- **Aviso ao sair:** com itens na lista ou título digitado, sair do `/montar` por um link do app abre a modal de confirmação ("Sair sem baixar o card?"). Recarregar ou fechar a aba limpa a montagem sem perguntar. Com a montagem vazia, não há aviso.
- **Card:** o `FavoritesCard` tem o nº 1 com imagem grande e os demais numa lista compacta numerada, nos formatos stories e quadrado. No stories, os 240px do topo ficam só com o fundo (o Instagram cobre essa área com foto, nome e botões), o título é centralizado e sobram 90px abaixo do rodapé. Se o título ocupar duas linhas e a lista não couber, a capa do nº 1 encolhe de 400px até no mínimo 340px. A prévia (`CardPreview`) escala o card para caber na coluna disponível, até 320×560 px, então não causa rolagem lateral em telas estreitas. Baixar e compartilhar seguem o mesmo fluxo de `/compartilhar` (veja abaixo).

### Modo demonstração

Os dados ficam em [shared/utils/demo-data.ts](shared/utils/demo-data.ts): um usuário "Visitante" e os três períodos com artistas, músicas e álbuns fictícios. As imagens são SVGs gerados no próprio arquivo (gradiente com as iniciais), embutidos como `data:` URL, então o demo não usa nenhuma imagem real e funciona sem rede. O modo é definido pela rota: tudo sob `/demo` usa esses dados, sem login e sem chamar a API.

### Como a imagem do card é gerada

- A lógica fica no composable `useCardExport()` e serve aos dois cards (`ShareCard` em `/compartilhar` e `FavoritesCard` em `/montar`). Em `/compartilhar`, os dados vêm de `GET /api/top`, servidos pelo cache do servidor.
- O `html-to-image` (`toPng`) desenha o `ShareCard` no tamanho real, com `pixelRatio: 1`, e o arquivo é baixado como `hotten-<período>-<formato>.png` (ex.: `hotten-4-semanas-stories.png`).
- Antes de desenhar, cada imagem do card é baixada pelo proxy `GET /api/image`, convertida em data URL e decodificada (`img.decode()`). Assim o desenho não depende de downloads nem do cache do navegador: no Safari do iOS, imagens ainda não decodificadas saíam em branco. Depois, os `src` originais são restaurados. As data URLs ficam guardadas na memória da página (até 60), então gerar de novo não baixa tudo outra vez.
- No WebKit (Safari e qualquer navegador no iOS), o PNG é gerado duas vezes e vale o segundo: a primeira passada às vezes sai com imagens em branco.
- Se alguma imagem não puder ser baixada (ex.: foto de perfil de um domínio fora da lista do proxy), ela vira um bloco cinza no card, nunca um espaço em branco.
- O PNG gerado fica guardado enquanto período, formato e dados não mudam, e serve tanto para "Baixar imagem" quanto para "Compartilhar".
- O botão "Compartilhar" só aparece em telas de toque cujo navegador aceita arquivos na Web Share API (`navigator.canShare({ files })`). Se o navegador recusar porque gerar a imagem demorou, a página pede um novo toque, e a imagem já está pronta.

## Fonte da marca

A marca Hotten usa a **Patua One** (só existe no peso 400). Ela é definida num lugar só, [app/utils/brand-font.ts](app/utils/brand-font.ts) (`BRAND_FONT`: família, peso e fonte reserva), e de lá vai para:

- **@nuxt/fonts** ([nuxt.config.ts](nuxt.config.ts)): baixa e serve a fonte localmente, com `global` e `preload` (o wordmark é desenhado num canvas e não aparece no CSS).
- **Tailwind** ([tailwind.config.ts](tailwind.config.ts)): a classe `font-brand` aplica a família **e** o peso da marca. Não combine com `font-bold`/`font-extrabold`, que gerariam negrito sintético.
- **Onde aparece:** o rodapé dos cards (`ShareCard` e `FavoritesCard`) e o `GlowingWordmark`, que espera a fonte carregar antes de desenhar. A navbar usa o lockup horizontal estático.

Para trocar a fonte da marca, mude só o `BRAND_FONT` (e reinicie o `pnpm dev`, já que o `nuxt.config.ts` e o `tailwind.config.ts` leem o arquivo na inicialização).

## Wordmark animado

O Hero da página de apresentação é o único lugar que renderiza este efeito em canvas 2D: a palavra "Hotten" na fonte da marca com um brilho que "respira", e faixas de luz que descem da base de cada perna das letras e se abrem em leque até a borda inferior. A lógica fica em [app/utils/glow-ribbons.ts](app/utils/glow-ribbons.ts) e o componente em [app/components/GlowingWordmark.vue](app/components/landing/GlowingWordmark.vue).

```vue
<GlowingWordmark text="Hotten" :scale="1" :spread="1" :intensity="1" />
```

| Prop | Padrão | O que faz |
| --- | --- | --- |
| `text` | `"Hotten"` | Palavra desenhada |
| `scale` | `1` | Tamanho da palavra (1 ≈ 80% da largura, limitado pela altura) |
| `spread` | `1` | Quanto as faixas se abrem em leque (`0` = retas) |
| `intensity` | `1` | Brilho das faixas, dos pulsos e do bloom |

Como funciona:

- **Pernas das letras:** o texto é desenhado num canvas auxiliar e a linha logo acima da base é lida pixel a pixel; cada trecho preenchido vira uma faixa.
- **Faixas:** cada uma tem cinco camadas de cor, de fora para dentro (`#5500FF`, `#8600FF`, `#FF00FF`, `#FF7100` e `#EFFF00`), somadas com `globalCompositeOperation = "lighter"`. As três de fora são anéis (só as laterais), com uma pequena sobreposição entre vizinhas; o núcleo laranja é cheio e recebe o amarelo só no centro. Assim o azul dos violetas não chega ao centro e o núcleo continua laranja. As cores quentes somem antes das frias ao descer, então a faixa esfria e some para baixo.
- **Bloom:** as faixas são desenhadas num buffer com 1/3 da resolução; esse buffer, reduzido mais 4 vezes e ampliado de volta, vira o bloom. O texto, o granulado e a vinheta são desenhados por cima, na resolução real.
- **Animação:** as faixas balançam devagar, pulsos de luz descem por faixas aleatórias a cada 1 a 3 segundos, e o mouse inclina as faixas para o lado em que está.
- **Desempenho e acessibilidade:** `devicePixelRatio` limitado a 2; o loop pausa quando o canvas sai da tela (`IntersectionObserver`) ou a aba fica oculta; com `prefers-reduced-motion` ativo, desenha um quadro estático. Ao desmontar, o componente cancela o `requestAnimationFrame` e remove observers e listeners.
- **Carregamento:** o canvas só existe no cliente (`<ClientOnly>`). A fonte da marca começa a carregar já no `setup` do componente, em paralelo com a montagem, e o efeito espera por ela (até 3 s) antes de desenhar. A palavra também fica num texto `sr-only`, para leitores de tela e buscadores.
- **Entrada:** a palavra surge com fade (0,6 s) e as faixas "escorrem" das letras até a borda inferior em 0,8 s, com uma ponta mais quente na frente. As do centro saem primeiro e as das pontas até 0,3 s depois. Os pulsos aleatórios só começam depois da entrada. Com `prefers-reduced-motion`, não há entrada: o quadro já aparece completo.

## Rotas

### `GET /auth/spotify`

Responde `404` com o [Spotify desligado](#spotify-desligado).

Inicia o login OAuth. Redireciona para a página de autorização do Spotify e, no retorno (callback na mesma URL), cria a sessão e redireciona para `/`.

A sessão guarda:

- `user`: `{ id, name, avatar }`, acessível no cliente
- `secure`: `{ accessToken, refreshToken }`, acessível apenas no servidor

Em caso de erro, o erro é registrado no console do servidor e o usuário é redirecionado para `/`.

### `GET /api/top`

Responde `404` com o [Spotify desligado](#spotify-desligado).

Retorna os 10 artistas, as 10 músicas e os 10 álbuns mais ouvidos do usuário logado nos três períodos de uma vez. Exige sessão e responde `401` sem login.

Query params:

| Parâmetro | Valores | Padrão | Descrição |
| --- | --- | --- | --- |
| `refresh` | `true` | — | Ignora o cache, busca dados novos no Spotify e grava o resultado no cache |

Os três períodos são buscados em paralelo e cada um vira uma chave da resposta: `short_term` (cerca de 4 semanas), `medium_term` (6 meses) e `long_term` (1 ano). `fetchedAt` é o horário em que os dados foram buscados no Spotify (ISO 8601).

```json
{
  "short_term": {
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
        "trackCount": 3,
        "bestPosition": 2
      }
    ]
  },
  "medium_term": { "artists": [], "tracks": [], "albums": [] },
  "long_term": { "artists": [], "tracks": [], "albums": [] },
  "fetchedAt": "2026-11-27T22:40:00.000Z"
}
```

#### Cache

A resposta fica em cache no servidor por **6 horas**, com `defineCachedFunction` do Nitro:

- A chave é o ID do usuário no Spotify, então o cache nunca é compartilhado entre contas.
- Enquanto o cache vale, a rota não chama o Spotify nem renova o token.
- Depois de 6 horas, a próxima requisição busca dados novos antes de responder (sem stale-while-revalidate).
- `?refresh=true` descarta a entrada do usuário e grava o resultado novo.
- O cache usa o storage `cache` do Nitro: em dev fica em disco, dentro de `.nuxt/`; em produção fica na memória do Worker, então se perde quando ele reinicia e não é compartilhado entre as instâncias.

#### Como o top de álbuns é calculado

O Spotify não tem um endpoint de top álbuns, então a rota busca as 50 músicas mais ouvidas do período (o máximo permitido) e agrupa por `album.id`:

- Cada música vale pontos pela posição: com 50 músicas, a 1ª vale 50, a 2ª vale 49 e assim por diante. A pontuação do álbum é a soma das suas músicas.
- Empates são decididos pelo número de músicas do álbum e, depois, pela melhor posição.
- Álbuns com menos de `MIN_TRACKS_PER_ALBUM` músicas (padrão `2`, em [server/utils/albums.ts](server/utils/albums.ts)) só entram para completar a lista quando não há álbuns suficientes. Isso evita que singles dominem o ranking. Use `1` para não filtrar.
- `trackCount` é quantas músicas do álbum estão entre as 50 mais ouvidas, e `bestPosition` é a melhor posição (de 1 a 50) de uma delas. Na tela, isso aparece como "3 músicas no top 50 · melhor #2".

As 10 primeiras dessas 50 músicas formam a lista `tracks`, então cada período usa só duas chamadas ao Spotify (seis no total, em paralelo).

### `GET /api/search`

Busca artistas, músicas ou álbuns na [API pública do Deezer](https://developers.deezer.com/api) e devolve um formato normalizado. Não exige login.

| Parâmetro | Valores | Descrição |
| --- | --- | --- |
| `type` | `artist`, `track`, `album` | O que buscar (obrigatório) |
| `q` | texto, até 100 caracteres | Termo de busca (obrigatório; espaços nas pontas são ignorados) |

Devolve até 10 resultados. `subtitle` é o artista (músicas e álbuns), `image` tem 500×500 e `fans` (só artistas) é o número de fãs no Deezer:

```json
{
  "results": [
    {
      "id": "6575789",
      "name": "Random Access Memories",
      "subtitle": "Daft Punk",
      "image": "https://cdn-images.dzcdn.net/images/cover/.../500x500-000000-80-0-0.jpg"
    }
  ]
}
```

Exemplo de artista (`type=artist`):

```json
{ "id": "415", "name": "Nirvana", "image": "https://cdn-images.dzcdn.net/images/artist/...", "fans": 10120979 }
```

- `type` ou `q` inválidos respondem `400`. Erro do Deezer responde `502`.
- Cada busca fica em cache por 10 minutos (`defineCachedFunction`), com a chave `tipo + termo` sem diferenciar maiúsculas.

### `GET /api/image`

Proxy das imagens usadas nos cards, para o navegador poder convertê-las em data URL antes de gerar o PNG (veja [Como a imagem do card é gerada](#como-a-imagem-do-card-é-gerada)). Não exige login.

| Parâmetro | Descrição |
| --- | --- |
| `url` | URL completa da imagem (obrigatório) |

- Aceita só HTTPS, sem porta nem usuário na URL, e só os hosts de imagem do Spotify (`i.scdn.co`, `mosaic.scdn.co`, `image-cdn-ak.spotifycdn.com`, `image-cdn-fa.spotifycdn.com`) e do Deezer (`cdn-images.dzcdn.net`, `e-cdns-images.dzcdn.net`). O resto responde `400`.
- Não segue redirecionamentos (`redirect: "manual"`, já que o Cloudflare Workers não aceita `"error"`) e só repassa respostas com `content-type` de imagem e até 5 MB; fora disso, ou se a origem falhar ou demorar mais de 8 s, responde `502`.
- Devolve a imagem com o `content-type` da origem e `Cache-Control: public, max-age=2592000, immutable` (30 dias), já que as URLs dessas CDNs mudam quando a imagem muda.

### Rotas do nuxt-auth-utils

O módulo registra automaticamente:

- `GET /api/_auth/session`: retorna a sessão atual (sem os dados de `secure`)
- `DELETE /api/_auth/session`: encerra a sessão (usado pelo `clear()` do botão "Sair")

## Limitações do Spotify

- **Modo de desenvolvimento**: apps novos no Spotify ficam em *Development mode*. Nesse modo, o dono do app precisa ter conta **Premium**, e apenas **até 5 usuários** cadastrados manualmente em **User Management** no dashboard conseguem fazer login. Outros usuários recebem erro. Para liberar o acesso público é preciso solicitar a extensão de cota ao Spotify.
- **Expiração do token**: o access token do Spotify expira em 1 hora. O `getSpotifyToken` renova o token automaticamente com o `refreshToken` quando ele expira.
