# Project Manager API

API REST do **Project Manager**, uma plataforma de gerenciamento de projetos em quadros Kanban. Esta primeira entrega cobre apenas o backend: usuários e tarefas.

## Tecnologias

- Node.js 24 e TypeScript
- NestJS 11
- MongoDB 8 com Mongoose
- Docker e Docker Compose
- class-validator e class-transformer (DTOs e validações)
- Swagger (documentação e testes das rotas)

## Como executar

Pré-requisito: **Docker Desktop** instalado e aberto.

    git clone https://github.com/annacaetano/Desafio-API---Giovanna-Farias-Caetano.git
    cd Desafio-API---Giovanna-Farias-Caetano
    docker compose up --build

Depois que subir:

- API: http://localhost:3000
- Documentação Swagger: http://localhost:3000/docs

Para parar: `docker compose down` (os dados do banco são mantidos). Para apagar também os dados: `docker compose down -v`.

## Rotas

### Usuários

| Método | Rota | Descrição |
|---|---|---|
| POST | /users | Cadastrar usuário |
| GET | /users | Listar usuários |
| GET | /users/:id | Consultar usuário |
| PATCH | /users/:id | Atualizar usuário |

### Tarefas

| Método | Rota | Descrição |
|---|---|---|
| POST | /tasks | Criar tarefa |
| GET | /tasks | Listar tarefas |
| GET | /tasks/:id | Consultar tarefa |
| PATCH | /tasks/:id | Atualizar dados da tarefa |
| DELETE | /tasks/:id | Remover tarefa |
| PATCH | /tasks/:id/status | Alterar status (coluna do Kanban) |
| PATCH | /tasks/:id/progress | Atualizar progresso (0 a 100) |
| PATCH | /tasks/:id/participants | Associar usuários à tarefa |

## Regras de negócio

- Toda tarefa possui um usuário criador (`createdBy`), que precisa existir. O criador entra automaticamente como participante.
- Status aceitos: `TODO`, `IN_PROGRESS` e `DONE`. Se o status não for informado na criação, a tarefa nasce em `TODO`. Depois, a mudança de status é manual, pela rota própria.
- Prioridades aceitas: `LOW`, `MEDIUM` e `HIGH`.
- O progresso deve estar entre 0 e 100.
- Uma tarefa pode ter um ou mais participantes, sem repetição.
- A data de término não pode ser anterior à data de início.
- O e-mail do usuário é único. A senha é salva com hash e nunca é devolvida pela API.
- Todos os dados recebidos são validados antes de serem salvos (campos desconhecidos são recusados).

## Decisões do projeto

- Como não há autenticação nesta fase, o id do criador da tarefa é enviado no corpo da requisição.
- A foto do usuário é opcional e guardada como link (`photoUrl`).
- Comentários e subtarefas não fazem parte desta entrega.

## Estrutura

    src/
      common/pipes/   validação de IDs
      tasks/          módulo de tarefas (controller, service, schema, DTOs, enums)
      users/          módulo de usuários



