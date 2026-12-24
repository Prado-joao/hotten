# Hotten

Retrospectiva musical do mês com login via Spotify (Nuxt 4, Nitro, Tailwind, nuxt-auth-utils, pnpm). Veja o [README.md](README.md) para a visão geral, a estrutura e as rotas.

## Regras

- **Mantenha o README.md atualizado.** Sempre que uma funcionalidade, rota, variável de ambiente ou dependência for adicionada ou alterada, atualize a seção correspondente do README.md na mesma alteração:
  - Funcionalidade: seção "Funcionalidades" (mova itens de "Planejadas" para "Atuais" quando forem implementados)
  - Rota (`server/api`, `server/routes`): seção "Rotas", com método, caminho e formato da resposta
  - Variável de ambiente: tabela de variáveis do README **e** o `.env.example` (sem valores reais)
  - Dependência: seção "Stack" quando for relevante para o projeto
  - Nova pasta ou arquivo estrutural: seção "Estrutura de pastas"
- A documentação é escrita em português.
- Rode `pnpm lint` e `pnpm typecheck` depois de mudanças em código e confirme que não há erros. O CI roda os dois e o `pnpm build` em todo PR.
- **Fonte da marca:** use a classe `font-brand` (logo, rodapé dos cards) e, em código, `BRAND_FONT`/`BRAND_FONT_STACK` de `app/utils/brand-font.ts`. Não escreva o nome da fonte em outro lugar nem combine `font-brand` com `font-bold`. Para trocar a fonte, mude só o `BRAND_FONT`.
- Use `pnpm` (não npm/yarn). O servidor de dev roda em `http://127.0.0.1:3004`.

## Componentes

- Componentes ficam em pastas por assunto dentro de `app/components/`: `app/` (moldura do app), `ui/` (peças genéricas), `landing/`, `recap/`, `card/` e `builder/`. O Nuxt usa `pathPrefix: false`: o nome do componente é o nome do arquivo, sem prefixo da pasta.
- **Reutilize antes de escrever marcação nova.** Use as peças de `ui/` em vez de repetir classes:
  - `UiContainer`: largura e margens de toda página (não escreva `mx-auto max-w-7xl px-6 md:px-8` à mão).
  - `UiButton`: todo botão ou link com cara de botão, inclusive links (`to`, `external`). Não use `hotten-button` direto.
  - `UiIconButton`: botões redondos só com ícone.
  - `UiField`: rótulo + controle. `UiTabs`: abas. `UiPageHeader`: título da página.
  - `UiThumb`: toda capa, foto ou avatar (cuida da reserva quando a imagem falta ou quebra; use `crossorigin` nos cards exportados).
- Peças genéricas, sem regra de negócio, levam o prefixo `Ui` e ficam em `ui/`. As de um assunto levam o nome do assunto (`CardFrame`, `RankList`, `LandingSection`).
- Se o mesmo trecho de marcação ou lógica aparece em dois lugares, extraia: marcação vira componente; lógica com estado vira composable (`app/composables/use-*.ts`); função pura vira util (`app/utils/`).

## Convenção de nomes

Nomes de código em inglês; textos da interface e documentação em português.

| O quê | Padrão | Exemplo |
| --- | --- | --- |
| Pastas | kebab-case minúsculo | `server/utils`, `shared/types` |
| Rotas, utils e types (`server/`, `shared/`) | kebab-case minúsculo | `server/utils/spotify-token.ts`, `server/api/top.get.ts` |
| Componentes Vue (`app/components/<assunto>/`) | PascalCase | `recap/RankCard.vue`, `ui/UiButton.vue` |
| Middlewares, composables, layouts e utils (`app/middleware/`, `app/composables/`, `app/layouts/`, `app/utils/`, `shared/utils/`) | kebab-case minúsculo | `auth.ts`, `use-recap-data.ts`, `demo-data.ts` |
| Páginas (`app/pages/`) | kebab-case minúsculo, em português | `compartilhar.vue` |
| Funções e variáveis | camelCase | `getSpotifyToken`, `rankAlbums` |
| Tipos e interfaces | PascalCase | `TopResponse`, `TopAlbum` |
| Constantes de configuração | UPPER_SNAKE_CASE | `MIN_TRACKS_PER_ALBUM`, `CACHE_MAX_AGE` |

- Campos que vêm direto da API do Spotify mantêm o nome original (ex.: `time_range`, `short_term`, `external_urls`).
- Páginas são a exceção ao inglês: o nome do arquivo vira a URL pública, que é texto da interface e por isso fica em português (`compartilhar.vue` → `/compartilhar`).
- Exceção: a URL pública `/auth/spotify` (arquivo `server/routes/auth/spotify.get.ts`) não muda, porque está cadastrada como Redirect URI no Spotify.
