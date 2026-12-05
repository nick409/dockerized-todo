# Real-Time To-Do Application

A containerized, full-stack task management application built using React, Node.js, Express, PostgreSQL, and Docker. The application supports real-time task synchronization using Server-Sent Events (SSE), allowing changes made in one browser session to be reflected across other connected sessions without requiring a page refresh.

The project was developed and containerized on a Raspberry Pi 4 (ARM64) to explore full-stack application development, containerization, service communication, and cloud deployment workflows.

## Overview

The application provides a minimal task management interface backed by a RESTful API and a PostgreSQL database. Each major component runs as an independent Docker service, with Docker Compose orchestrating the application environment.

### Key Features

- **Task Management:** Create, retrieve, complete, and delete tasks.
- **Persistent Storage:** Store task information in PostgreSQL.
- **Real-Time Synchronization:** Broadcast task updates to connected clients using Server-Sent Events.
- **RESTful API:** Handle frontend-backend communication through HTTP endpoints.
- **Containerized Architecture:** Run the frontend, backend, and database in separate Docker containers.
- **Persistent Docker Volumes:** Retain database records across container restarts.
- **Responsive Interface:** Minimalist dark-themed interface designed for desktop and mobile screens.

## Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| Frontend | React | User interface and component management |
| Frontend Tooling | Vite | Development server and production builds |
| Backend | Node.js | Server-side JavaScript runtime |
| Backend Framework | Express.js | REST API and HTTP server |
| Real-Time Communication | Server-Sent Events | Server-to-client live updates |
| Database | PostgreSQL | Persistent task storage |
| Database Driver | node-postgres (`pg`) | PostgreSQL connectivity |
| Containerization | Docker | Application containerization |
| Container Orchestration | Docker Compose | Multi-container application management |
| Version Control | Git | Source code version management |
| Code Hosting | GitHub | Remote repository hosting |
| Frontend Deployment | Vercel | Planned frontend hosting |
| Backend Deployment | Render | Planned backend hosting |
| Managed Database | Neon | Planned production database hosting |

## Architecture

The application follows a three-tier architecture consisting of a frontend, backend, and database.

```text
                 CLIENT BROWSER
                       |
                       |
                React + Vite
                 Frontend
                 Port 5173
                       |
                 HTTP / SSE
                       |
                       v
              Node.js + Express
                  Backend
                 Port 5000
                       |
                       |
                 PostgreSQL
                  Database
                 Port 5432
```

Each application component is isolated within its own Docker container.

### Docker Services

| Service | Container Image | Responsibility |
|---|---|---|
| Frontend | Custom Node.js build + Nginx runtime | Serves the React application |
| Backend | Custom Node.js image | Handles API requests and SSE connections |
| Database | PostgreSQL 16 Alpine | Stores application data |

Docker Compose manages the services, networking, startup dependencies, and persistent database volume.

## Project Structure

```text
todo-docker/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   │
│   ├── public/
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── server.js
│   ├── db.js
│   ├── Dockerfile
│   └── package.json
│
├── database/
│   └── init.sql
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Docker Engine
- Docker Compose
- Git

Node.js and npm are useful for local development outside Docker.

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/todo-docker.git

cd todo-docker
```

### 2. Build the Docker Images

```bash
docker compose build
```

This builds the frontend and backend images using their respective Dockerfiles.

### 3. Start the Application

```bash
docker compose up -d
```

Docker Compose starts the frontend, backend, and PostgreSQL services.

### 4. Verify Running Containers

```bash
docker compose ps
```

### 5. Access the Application

Open the following address in your browser:

```text
http://localhost:5173
```

The backend API is accessible at:

```text
http://localhost:5000
```

### 6. Stop the Application

```bash
docker compose down
```

To stop the containers without deleting the persistent database volume, use the command above.

## API Documentation

The backend exposes the following REST API endpoints:

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/api/tasks` | Retrieve all tasks |
| POST | `/api/tasks` | Create a new task |
| PATCH | `/api/tasks/:id` | Update task completion status |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/events` | Establish an SSE connection |

### Example: Create a Task

**Request**

```http
POST /api/tasks
Content-Type: application/json
```

**Request Body**

```json
{
  "title": "Learn Docker"
}
```

**Response**

```json
{
  "id": 1,
  "title": "Learn Docker",
  "completed": false
}
```

## Real-Time Communication

The application implements Server-Sent Events (SSE) to provide real-time updates from the backend to connected browser clients.

When a client connects to `/api/events`, the backend establishes a persistent HTTP connection and registers that client for event notifications.

Whenever a task is created, updated, or deleted, the backend broadcasts the corresponding event to connected clients.

The frontend listens for these events using the browser's native `EventSource` API and refreshes its task list accordingly.

### Supported Events

| Event | Trigger |
|---|---|
| `connected` | Client establishes an SSE connection |
| `task-created` | A new task is created |
| `task-updated` | A task's completion status changes |
| `task-deleted` | A task is deleted |

This approach enables live synchronization without continuous polling or manually refreshing the browser.

The current implementation uses an in-memory collection of SSE connections and is intended for a single backend instance.

## Database Design

The application uses PostgreSQL to persist task information.

### Tasks Table

```sql
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

| Column | Data Type | Description |
|---|---|---|
| id | SERIAL | Unique task identifier |
| title | VARCHAR(255) | Task description |
| completed | BOOLEAN | Task completion status |
| created_at | TIMESTAMPTZ | Task creation timestamp |

Docker Compose uses a named volume to preserve PostgreSQL data independently of the database container lifecycle.

## Useful Docker Commands

| Command | Description |
|---|---|
| `docker compose build` | Build application images |
| `docker compose up -d` | Start all services |
| `docker compose down` | Stop all services |
| `docker compose ps` | List running services |
| `docker compose logs -f` | Stream application logs |
| `docker compose restart` | Restart services |
| `docker images` | List downloaded and built images |
| `docker volume ls` | List Docker volumes |

## Development Environment

This project was developed on a Raspberry Pi 4 with a 64-bit ARM architecture (`aarch64`).

The development environment included:

| Component | Version |
|---|---|
| Architecture | ARM64 |
| Docker Engine | 29.10.1 |
| Docker Compose | 5.8.1 |
| Node.js | 26.13.0 |
| npm | 11.20.0 |

The application uses multi-container Docker orchestration to keep the frontend, backend, and database isolated while allowing them to communicate through a shared Docker network.

## Deployment Strategy

The application is designed to use separate hosting services for its production components:

- **Vercel:** React frontend hosting.
- **Render:** Dockerized Node.js backend hosting, including SSE connections.
- **Neon:** Managed PostgreSQL database.

The production frontend communicates with the backend through an environment-configured API URL. The backend connects to the managed PostgreSQL database through its connection string.

Production deployment requires appropriate environment variables, CORS configuration, and database connectivity.

## Learning Objectives

This project was built to gain practical experience with:

1. Full-stack application development using React and Node.js.
2. Designing and implementing RESTful APIs.
3. Understanding asynchronous server-client communication.
4. Implementing real-time updates using Server-Sent Events.
5. Integrating PostgreSQL with a Node.js backend.
6. Creating custom Docker images using Dockerfiles.
7. Running multiple independent services using Docker Compose.
8. Managing persistent database storage using Docker volumes.
9. Working with ARM64 container environments.
10. Understanding Git-based deployment workflows and cloud hosting.

## Future Improvements

- User authentication and individual task management.
- Task priorities, categories, and due dates.
- Shared task lists and collaborative functionality.
- Improved API validation and error handling.
- Redis-based event distribution for multi-instance backend deployments.
- Automated testing and CI/CD pipelines.
- Production monitoring and logging.

## License

This project is currently available for educational and personal development purposes. A formal open-source license can be added when the repository's licensing terms are decided.

---

**Built as a hands-on exploration of full-stack development, containerization, real-time communication, and cloud deployment.**
