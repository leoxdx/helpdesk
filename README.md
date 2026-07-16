# HelpDesk API

Sistema de Gerenciamento de Chamados com três perfis de usuário: **Administrador**, **Técnico** e **Cliente**.

Construído com a mesma estrutura da API de restaurante: Node.js + Express + TypeScript + Knex + SQLite + Zod, com autenticação JWT e senhas criptografadas com bcrypt.

## Como rodar

```bash
npm install
npm run knex -- migrate:latest   # cria as tabelas
npm run knex -- seed:run         # cria o admin e os serviços iniciais
npm run dev                      # inicia em http://localhost:3333
```

**Admin padrão (criado pelo seed):** `admin@helpdesk.com` / `admin123`

## Perfis e permissões

| Ação | Admin | Técnico | Cliente |
|---|---|---|---|
| Criar conta (cadastro público) | — | — | ✅ |
| Login | ✅ | ✅ | ✅ |
| Criar/editar técnicos (com horários) | ✅ | — | — |
| Listar/excluir clientes | ✅ | — | só a própria conta |
| Criar/editar/ativar serviços | ✅ | — | — |
| Listar serviços | ✅ | ✅ | ✅ |
| Abrir chamado | — | — | ✅ |
| Ver chamados | todos | os seus | os seus |
| Mudar status do chamado | ✅ | só os seus | — |
| Adicionar/remover serviços no chamado | ✅ | só os seus | — |

## Rotas

### Autenticação
- `POST /sessions` — login `{ email, password }` → retorna `{ token, user }`

### Usuários
- `POST /users` — cadastro público de cliente `{ name, email, password }`
- `PUT /users` 🔒 — atualiza o próprio perfil

### Técnicos (admin)
- `GET /technicians` 🔒
- `POST /technicians` 🔒 — `{ name, email, password, hours: ["08:00", ...] }`
- `PUT /technicians/:id` 🔒

### Clientes
- `GET /clients` 🔒 (admin)
- `DELETE /clients/:id` 🔒 (admin ou o próprio cliente)

### Serviços
- `GET /services` 🔒 — aceita `?active=true`
- `POST /services` 🔒 (admin) — `{ title, price }`
- `PUT /services/:id` 🔒 (admin) — `{ title?, price?, active? }`

### Chamados
- `GET /tickets` 🔒 — filtrado automaticamente pelo perfil
- `GET /tickets/:id` 🔒 — detalhe com serviços e valor total
- `POST /tickets` 🔒 (cliente) — `{ service_id, description }` (técnico atribuído automaticamente ao menos ocupado)
- `PATCH /tickets/:id/status` 🔒 (admin/técnico) — `{ status: "open" | "in_progress" | "closed" }`
- `POST /tickets/:ticket_id/services` 🔒 (admin/técnico) — adiciona serviço extra `{ service_id }`
- `DELETE /tickets/:ticket_id/services/:id` 🔒 (admin/técnico)

🔒 = exige header `Authorization: Bearer <token>`

## Banco de dados

- `users` — id, name, email (único), password (hash), role (`admin | technician | client`)
- `technician_hours` — horários de disponibilidade do técnico ("HH:MM")
- `services` — título, preço, ativo
- `tickets` — cliente, técnico, descrição, status (`open | in_progress | closed`)
- `ticket_services` — serviços do chamado com o preço congelado no momento da contratação
