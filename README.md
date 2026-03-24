# Laser Harp Web System

Sistema fullstack IoT com backend em NestJS e frontend em Next.js para integrar um ESP32 via WebSocket, exibir eventos em tempo real, trocar instrumentos remotamente e registrar histórico.

## Stack

- Backend: NestJS, REST, Socket.IO Gateway, JWT (access + refresh), Prisma, PostgreSQL
- Frontend: Next.js App Router, TypeScript, TailwindCSS, componentes UI no estilo shadcn, Recharts, Socket.IO Client, Zustand, Sonner
- Infra: Docker e Docker Compose

## Estrutura

```
.
|-- backend/
|   |-- prisma/
|   |   \-- schema.prisma
|   |-- src/
|   |   |-- common/
|   |   |   |-- decorators/
|   |   |   \-- guards/
|   |   |-- infra/
|   |   |   \-- prisma/
|   |   \-- modules/
|   |       |-- auth/
|   |       |-- device/
|   |       |-- instrument/
|   |       \-- logs/
|   \-- Dockerfile
|-- frontend/
|   |-- app/
|   |   |-- dashboard/
|   |   \-- login/
|   |-- components/
|   |-- hooks/
|   |-- services/
|   \-- store/
\-- docker-compose.yml
```

## Backend

### REST API

- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- GET /instrument
- POST /instrument/select
- GET /logs
- GET /device/status

### WebSocket

- Namespace: /ws

Eventos recebidos do ESP32:

- notePlayed

Payload:

```json
{
	"string": 1,
	"instrument": "piano",
	"timestamp": 171000000
}
```

Eventos enviados para ESP32:

- changeInstrument

Payload:

```json
{
	"instrument": "guitar"
}
```

Eventos broadcast para frontend:

- notePlayed
- deviceStatus
- instrumentChanged

### Regras implementadas

- Persistência de log para cada nota tocada
- Instrumento ativo por dispositivo
- Suporte preparado para múltiplos dispositivos (deviceId em status e logs)
- JWT com access token e refresh token
- Rotas protegidas por guard global (exceto endpoints públicos de auth)

## Banco de dados (Prisma)

Modelos implementados:

- User: id, email, password, refreshTokenHash
- Device: id, name, status, currentInstrumentId
- Instrument: id, name
- Log: id, string, instrumentId, deviceId, timestamp

Arquivo do schema:

- backend/prisma/schema.prisma

## Frontend

### Funcionalidades

- Login/registro com armazenamento de tokens
- Guard de rota client-side para dashboard
- Dashboard com:
	- gráfico realtime de cordas tocadas
	- histórico de logs
	- status online/offline de dispositivos
	- seletor de instrumento
- Reconnect automático do socket
- Loading states e toasts de feedback

## Variáveis de ambiente

Backend:

- backend/.env.example

Frontend:

- frontend/.env.example

## Rodando localmente (sem Docker)

1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:generate
npm run prisma:migrate
npm run start:dev
```

2. Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

3. Acesse:

- Frontend: http://localhost:3001 (ou porta exibida pelo Next)
- Backend: http://localhost:3000

## Rodando com Docker

```bash
docker compose up --build
```

Serviços:

- app (backend)
- postgres

## Simulação rápida de ESP32

Use qualquer cliente Socket.IO e conecte em:

- ws://localhost:3000/ws?type=esp

Depois emita notePlayed com o payload acima.

## Produção

Pontos já preparados:

- separação por módulos
- infraestrutura desacoplada (Prisma)
- autenticação com refresh
- gateway dedicado em /ws

Pontos recomendados antes de deploy:

- configurar CORS com origem específica
- rotação de secrets JWT
- observabilidade (logs estruturados + métricas)
- testes automatizados (unit/e2e)