# agendaWeb

Agenda pessoal: tarefas, calendário e hábitos, com identidade visual própria
(papel/âmbar + tipografia Fraunces) e dark/light mode em todo o app.

## Stack

- **web/** — Angular 20 (standalone components, signals, Tailwind v4), FullCalendar.
- **api/** — .NET 10, EF Core + Npgsql, autenticação JWT.
- **Postgres** — banco de dados.

## Funcionalidades

- Autenticação (cadastro/login com JWT).
- Tarefas: criar, editar, concluir, marcar como importante/urgente, filtrar.
- Calendário mensal (FullCalendar) com cores por prioridade.
- Hábitos: acompanhar a semana marcando os dias concluídos.
- Painel com KPIs e prioridades.
- Tema claro/escuro com alternância no topo.

## Rodando localmente

Pré-requisitos: .NET 10 SDK, Node 22+, Postgres rodando.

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
2. Adicione um serviço a partir deste repositório — ele usa o `Dockerfile`
   da raiz (build do front + build da API + runtime num só container).
3. No serviço da API, defina as variáveis (ver `.env.example`):
   - `Jwt__Key` — chave secreta do JWT.
   - Referencie o Postgres para que `DATABASE_URL` seja injetado (a API converte
     para o formato do Npgsql automaticamente).
   - `PORT` é fornecido pelo Railway.

Em produção o front chama a API na mesma origem sob `/api`, então não há CORS.

## Licença

[MIT](LICENSE).
