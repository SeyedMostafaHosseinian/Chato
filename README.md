# Chato

Chato is a real-time chat monorepo with a NestJS Socket.IO backend and a React/Vite web client. It currently runs as an in-memory prototype with JWT-based authentication, private chat rooms, message delivery updates, read receipts, and live contact presence.

## Table of Contents

- [Workspace Structure](#workspace-structure)
- [Tech Stack](#tech-stack)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Runtime Configuration](#runtime-configuration)
- [Realtime Events](#realtime-events)
- [Demo Accounts](#demo-accounts)
- [Development Notes](#development-notes)

## Workspace Structure

```text
.
├── backend/        # NestJS API and Socket.IO gateway
└── frontend-web/   # React, Vite, Tailwind CSS web client
```

Each application owns its own `package.json`, lockfile, TypeScript configuration, and build scripts. There is no root package manager workspace configured yet, so commands should be run from the individual app directories.

## Tech Stack

**Backend**

- NestJS 11
- Socket.IO via `@nestjs/platform-socket.io`
- JWT authentication with `jsonwebtoken`
- Class validation and transformation
- Jest for tests

**Frontend**

- React 19
- Vite
- TypeScript
- Tailwind CSS 4
- Zustand with Immer for global state
- React Router
- Socket.IO client
- React Hook Form

## Features

- Login and registration over WebSocket events
- Token-based session restoration
- Private chat room list
- Real-time message delivery
- Optimistic message reconciliation with client-generated IDs
- Read receipts
- Contact online/offline presence
- Global frontend store for user, room, message, unread, and contact status state

## Prerequisites

- Node.js 22 or newer is recommended for parity with the current development environment.
- npm 10 or newer.

## Getting Started

Install dependencies for each application:

```bash
cd backend
npm install

cd ../frontend-web
npm install
```

Start the backend:

```bash
cd backend
npm run start:dev
```

The backend listens on `http://localhost:3000` and exposes the Socket.IO namespace at:

```text
http://localhost:3000/event
```

Start the frontend in a second terminal:

```bash
cd frontend-web
npm run dev
```

The frontend runs on Vite's default development server:

```text
http://localhost:5173
```

## Available Scripts

### Backend

Run these from `backend/`.

| Command | Description |
| --- | --- |
| `npm run start` | Start the NestJS application |
| `npm run start:dev` | Start the backend in watch mode |
| `npm run start:debug` | Start in debug watch mode |
| `npm run build` | Compile the backend to `dist/` |
| `npm run start:prod` | Run the compiled backend |
| `npm run lint` | Run ESLint with fixes |
| `npm run format` | Format backend source and tests |
| `npm run test` | Run unit tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:cov` | Run tests with coverage |
| `npm run test:e2e` | Run end-to-end tests |

### Frontend

Run these from `frontend-web/`.

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the web app |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

## Runtime Configuration

The project currently uses hardcoded local development URLs:

- Backend HTTP port: `3000`
- Socket.IO namespace: `/event`
- Frontend dev origin allowed by backend CORS: `http://localhost:5173/`
- Frontend socket URL: `http://localhost:3000/event`

The backend port can be overridden with `PORT`:

```bash
PORT=4000 npm run start:dev
```

If you change the backend port, update the socket URL in `frontend-web/src/contexts/socket/SocketContextProvidet.tsx` as well.

## Realtime Events

The backend gateway is implemented in `backend/src/modules/chat/chat.gateway.ts`.

### Client to Server

| Event | Purpose |
| --- | --- |
| `check_auth` | Validate the token from the socket handshake and return the current user plus rooms |
| `login` | Authenticate a user and return a JWT |
| `register` | Create an in-memory user and return a JWT |
| `sendMessage` | Send a message to an existing room |
| `newChat` | Start a private chat with a contact |
| `add_seen` | Mark a message as read by the current user |

### Server to Client

| Event | Purpose |
| --- | --- |
| `authentication_state` | Returns session validation state, user data, and rooms |
| `update_messages` | Pushes new messages or new room messages to connected participants |
| `message_read` | Notifies a message author that a message was read |
| `user_status` | Notifies contacts when a user transitions online or offline |

## Demo Accounts

The backend seeds three in-memory users:

| Username | Password |
| --- | --- |
| `mostafa` | `1234` |
| `mohammad` | `1234` |
| `ali` | `1234` |

Seeded data is reset every time the backend process restarts.

## Development Notes

- Data is stored in memory using `Map` instances. There is no database or persistence layer yet.
- JWT signing currently uses a hardcoded secret in the gateway. Move this to environment configuration before production use.
- The backend build currently succeeds with `npm run build`.
- The frontend build may require cleanup of existing strict TypeScript issues before it can complete successfully.
- The repository contains generated starter READMEs in the app folders; this root README is the main project overview.
