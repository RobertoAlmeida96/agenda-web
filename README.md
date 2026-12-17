# agendaWeb

> Agenda pessoal — tarefas, calendário e hábitos — com identidade visual própria
> (papel/âmbar + tipografia Fraunces) e dark/light mode em todo o app.

[![Live](https://img.shields.io/badge/demo-online-16a34a)](https://agendaweb.up.railway.app)
[![License: MIT](https://img.shields.io/badge/license-MIT-amber)](LICENSE)
![.NET 10](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)
![Angular 20](https://img.shields.io/badge/Angular-20-DD0031?logo=angular&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?logo=postgresql&logoColor=white)

**🔗 Demo ao vivo:** https://agendaweb.up.railway.app
(cadastre-se e use — é open source, MIT)

## O problema que resolve

Eu precisava de um lugar só meu pra anotar tarefas, enxergar a semana e não deixar
hábitos caírem no esquecimento — sem planilha, sem app lotado de recurso que eu não uso.
Então construí a minha própria agenda: rápida, bonita, com tema claro/escuro, e aberta
pra quem quiser usar ou estudar o código.

## Telas

| Painel | Calendário |
|---|---|
| ![Painel](prints/02-painel.png) | ![Calendário](prints/04-calendario.png) |
| **Hábitos** | **Painel (escuro)** |
| ![Hábitos](prints/05-habitos.png) | ![Painel escuro](prints/06-painel-escuro.png) |

## Funcionalidades

- **Autenticação** — cadastro/login com JWT; senha com hash BCrypt.
- **Tarefas** — criar, editar, concluir, marcar como importante/urgente, filtrar por
  período, texto, status e "sem data".
- **Calendário** mensal (FullCalendar) com cores por prioridade.
- **Hábitos** — acompanhar a semana marcando os dias concluídos.
- **Painel** com KPIs e prioridades e o gráfico de tarefas da semana.
- **Tema claro/escuro** com alternância no topo, persistido.

## Arquitetura

Front e API sobem num **único container** (o `Dockerfile` da raiz faz o build do Angular,
o build da API e empacota tudo); em produção a API serve o Angular buildado pelo `wwwroot`,
então o front chama a API na **mesma origem** sob `/api` — sem CORS.

```mermaid
flowchart LR
    U[Navegador] -->|HTTPS| A

    subgraph Container[Container único - Railway]
        A["API .NET 10<br/>(serve o Angular + /api)"]
    end

    A -->|Npgsql / EF Core| P[(PostgreSQL)]

    A -. JWT no localStorage .-> U
```

- **Estado no cliente:** só o token JWT no `localStorage`.
- **Estado no servidor:** nenhum cache; tudo persiste no Postgres.
- **Migrations** são aplicadas automaticamente no startup (deploy sem passo manual).

## Stack

| Camada | Tecnologia |
|---|---|
| `web/` | Angular 20 (standalone components, signals, Tailwind v4), FullCalendar |
| `api/` | .NET 10, ASP.NET Core, EF Core + Npgsql, JWT, BCrypt |
| Banco | PostgreSQL |
| Deploy | Docker + Railway |

## Endpoints

Base: `/api` · rotas de tarefas e hábitos exigem `Authorization: Bearer <token>`.

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth/cadastro` | Cria usuário e devolve o token |
| `POST` | `/api/auth/login` | Autentica e devolve o token |
| `GET` | `/api/tarefas` | Lista tarefas (filtros: `inicio`, `fim`, `busca`, `concluida`, `semData`) |
| `POST` | `/api/tarefas` | Cria tarefa |
| `PUT` | `/api/tarefas/{id}` | Edita tarefa |
| `PATCH` | `/api/tarefas/{id}/concluir` | Alterna concluída |
| `DELETE` | `/api/tarefas/{id}` | Exclui tarefa |
| `GET` | `/api/habitos` | Lista hábitos com os dias marcados |
| `POST` | `/api/habitos` | Cria hábito |
| `POST` | `/api/habitos/{id}/dias` | Marca/desmarca um dia (alterna) |
| `DELETE` | `/api/habitos/{id}` | Exclui hábito |

## Segurança

- Senhas com **hash BCrypt** (nunca em texto puro).
- **JWT** assinado (HMAC-SHA256); as rotas de dados exigem token.
- **Rate limiting por IP** no `/api/auth` (10 req/min) pra frear força bruta — a API
  respeita `X-Forwarded-For` atrás do proxy do Railway.
- **Validação de entrada** nos DTOs (tamanho mínimo de senha, limites de tamanho).

## Decisões e limitações conhecidas

Este é um projeto pessoal/portfólio, e algumas escolhas foram deliberadas para manter
o escopo enxuto. Os trade-offs estão documentados aqui de propósito:

- **Cadastro sem verificação de e-mail.** O e-mail não é confirmado por link. Para uma
  agenda pessoal isso é aceitável (cada conta só enxerga os próprios dados), mas permite
  contas com e-mail falso. _Próximo passo:_ enviar link de confirmação quando houver um
  serviço de e-mail; captcha se aparecer abuso de bots.
- **JWT sem revogação no servidor.** Não há sessão no servidor — o token (validade de
  **1 dia**) é válido até expirar, então o "sair" é client-side e não dá para derrubar um
  token específico remotamente. A janela curta mitiga token vazado. _Próximo passo:_
  "security stamp" por usuário (ou denylist) para permitir logout remoto e invalidar
  tokens ao trocar a senha.
- **Sem recuperação de senha.** Depende da verificação de e-mail acima; fora do escopo
  atual.
- **Plano hobby do Railway.** O limite prático é cota/custo da hospedagem, não o código.

## Rodando localmente

Pré-requisitos: **.NET 10 SDK**, **Node 22+**, **Postgres** rodando.

**API** (porta 5000):

```bash
cd api
# configure os segredos (uma vez):
dotnet user-secrets set "ConnectionStrings:Default" "Host=localhost;Port=5432;Database=agenda;Username=postgres;Password=postgres"
dotnet user-secrets set "Jwt:Key" "uma-chave-bem-longa-e-aleatoria"
dotnet run --launch-profile http
```

As migrations são aplicadas automaticamente no startup.

**Front** (porta 4200):

```bash
cd web
npm install
npm start
```

Abra http://localhost:4200.

## Deploy (Railway)

Dois serviços: a **API** (que também serve o Angular buildado via `wwwroot`) e o **Postgres**.

1. Crie um projeto no Railway e adicione um Postgres.
2. Adicione um serviço a partir deste repositório — ele usa o `Dockerfile` da raiz
   (build do front + build da API + runtime num só container).
3. No serviço da API, defina as variáveis (ver `.env.example`):
   - `Jwt__Key` — chave secreta do JWT.
   - Referencie o Postgres para que `DATABASE_URL` seja injetado (a API converte
     para o formato do Npgsql automaticamente).
   - `PORT` é fornecido pelo Railway.

Em produção o front chama a API na mesma origem sob `/api`, então não há CORS.

## Licença

[MIT](LICENSE).
