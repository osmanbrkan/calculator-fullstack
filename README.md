# Forma — Calculation Workspace

A responsive full-stack calculator built with React, TypeScript,
and Go as part of the Sezzle Junior Software Engineer
take-home assignment.

Forma combines a clean and accessible calculator interface
with a lightweight REST API. The goal is to make everyday
calculations simple while demonstrating maintainable software
architecture, reliable error handling, and comprehensive testing.

---

## Features

### Calculator

- Addition, subtraction, multiplication, and division
- Power, square root, and percentage operations
- Decimal and negative number support
- Mathematical operator precedence
- Right-associative exponentiation
- Clear, backspace, and sign toggle
- Previous answer recall (Ans)

### User Experience

- Responsive desktop and mobile layouts
- Light and dark themes
- Persistent calculation history
- Reuse previous calculation results
- Copy results to the clipboard
- Keyboard shortcuts
- Real-time API availability indicator
- Loading states and user-friendly error messages

### Engineering

- Type-safe React frontend
- Go REST API using the standard library
- Frontend and backend input validation
- Unit and integration tests
- HTML and text-based coverage reports
- Multi-stage Docker builds
- Docker Compose orchestration
- Nginx reverse proxy
- Container health checks

---

## Screenshots

### Light Mode

![Forma Light Mode](docs/screenshots/light-mode.png)

### Dark Mode

![Forma Dark Mode](docs/screenshots/dark-mode.png)

### Responsive Mobile Layout

<p align="center">
  <img src="docs/screenshots/responsive1.png"
       alt="Mobile calculator interface" width="48%" />
  <img src="docs/screenshots/responsive2.png"
       alt="Mobile calculation history" width="48%" />
</p>

The interface adapts to smaller screens by placing the
calculator and calculation history in a vertical layout.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript |
| Styling | CSS |
| Build Tool | Vite |
| Backend | Go |
| API | REST, HTTP, JSON |
| Frontend Testing | Vitest, React Testing Library |
| Backend Testing | Go testing package, httptest |
| Coverage | Vitest V8, Go Cover |
| Linting | Oxlint |
| Web Server | Nginx |
| Containerization | Docker, Docker Compose |
| Browser Storage | localStorage |

---

## Architecture

Forma follows a client-server architecture with a clear
separation between presentation, application state,
API communication, and arithmetic execution.

```mermaid
flowchart TD
    Browser[User Browser]
    Nginx[Nginx Web Server]
    React[React Application]
    Hooks[Calculator and Application Hooks]
    Client[API Service]
    Handler[Go HTTP Handler]
    Engine[Calculation Engine]
    Storage[(Browser localStorage)]

    Browser --> Nginx
    Nginx -->|Static assets| React
    React --> Hooks
    Hooks --> Client
    Client -->|HTTP and JSON| Nginx
    Nginx -->|API requests| Handler
    Handler -->|Validated operands| Engine
    Engine -->|Result or error| Handler
    Hooks <--> Storage
```

In the Docker environment, Nginx serves the compiled
frontend and forwards API requests to the backend service
through an internal Docker network.

The frontend manages user interaction, expression state,
and operator precedence. Arithmetic operations are executed
by the Go backend.

Calculation history and theme preferences are stored locally
in the browser. No external database is required.

---

## Project Structure

```text
sezzle-calculator/
├── backend/
│   ├── cmd/
│   │   └── server/
│   │       ├── main.go
│   │       └── main_test.go
│   ├── internal/
│   │   ├── calculator/
│   │   │   ├── calculator.go
│   │   │   └── calculator_test.go
│   │   └── handler/
│   │       ├── handler.go
│   │       ├── handler_test.go
│   │       └── models.go
│   ├── Dockerfile
│   ├── .dockerignore
│   └── go.mod
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── test/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   └── .env.example
│
├── docs/
│   ├── AI_PROMPTS.md
│   ├── backend-coverage.html
│   ├── backend-coverage.txt
│   ├── frontend-coverage/
│   ├── frontend-coverage.txt
│   └── screenshots/
│
├── compose.yaml
├── .gitignore
└── README.md
```

---

## Getting Started

There are two ways to run the application:

1. Docker Compose — recommended for a quick setup.
2. Local development — recommended when modifying the
   frontend or backend source code.

Run the following commands from the repository root unless
otherwise specified.

### Prerequisites

For Docker setup:

- Docker Engine or Docker Desktop
- Docker Compose v2

For local development:

- Go 1.27.4
- Node.js 26
- npm
- Git

The application was developed and tested using Go 1.27.4
and Node.js 26.

---

## Option 1 — Run with Docker

Make sure Docker is running, then execute:

```bash
docker compose up --build -d
```

The build process installs dependencies, runs automated
tests, and compiles both applications.

Once the containers are running, open:

- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- API health: http://localhost:8080/api/health

### Check Service Status

```bash
docker compose ps
```

Both services should report a healthy status after their
health checks have completed.

### View Logs

```bash
docker compose logs -f
```

### Stop the Application

```bash
docker compose stop
```

### Remove Containers and Network

```bash
docker compose down
```

The Docker setup uses separate multi-stage images for
the frontend and backend. The backend runs as a non-root
user, and both services include health checks.

The exposed ports are bound to the local machine by default.

---

## Option 2 — Local Development

### Start the Backend

From the repository root:

```bash
cd backend
go mod download
go run ./cmd/server
```

The API will run on:

```text
http://localhost:8080
```

Verify that it is available:

```bash
curl http://localhost:8080/api/health
```

Expected response:

```json
{
  "status": "ok"
}
```

### Start the Frontend

Open a separate terminal from the repository root:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

Open the application at:

```text
http://localhost:5173
```

Keep both development servers running while using the
application.

If the Docker containers are already running on these
ports, stop them before starting the local servers.

---

## Environment Variables

### Backend

| Variable | Default | Description |
| --- | --- | --- |
| PORT | 8080 | HTTP server port |
| ALLOWED_ORIGIN | http://localhost:5173 | Allowed CORS origin |

Example:

```bash
PORT=8080 ALLOWED_ORIGIN=http://localhost:5173 go run ./cmd/server
```

### Frontend

| Variable | Default | Description |
| --- | --- | --- |
| VITE_API_BASE_URL | http://localhost:8080 | Backend API base URL |

Example `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080
```

In the Docker build, the API base URL is configured as `/`.
This enables same-origin API requests through Nginx.

---

## API Documentation

Base URL:

```text
http://localhost:8080
```

### Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/health | Check API availability |
| POST | /api/calculate | Perform an arithmetic operation |

All calculation requests and responses use JSON.

### Health Check

```bash
curl http://localhost:8080/api/health
```

Response — HTTP 200:

```json
{
  "status": "ok"
}
```

### Calculate

```http
POST /api/calculate
Content-Type: application/json
```

Request fields:

| Field | Type | Description |
| --- | --- | --- |
| operation | string | Supported operation name |
| a | number | First operand |
| b | number | Required for binary operations; omitted for unary operations |

### Supported Operations

| Operation | API Value | Operands | Example | Result |
| --- | --- | --- | --- | --- |
| Addition | add | a, b | 12 + 8 | 20 |
| Subtraction | subtract | a, b | 12 - 8 | 4 |
| Multiplication | multiply | a, b | 12 × 8 | 96 |
| Division | divide | a, b | 12 ÷ 4 | 3 |
| Power | power | a, b | 2 ^ 8 | 256 |
| Square Root | sqrt | a | √81 | 9 |
| Percentage | percentage | a | 25% | 0.25 |

Percentage is implemented as a unary operation that
divides the operand by 100.

### Example 1 — Addition

```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"add","a":12,"b":8}'
```

Response — HTTP 200:

```json
{
  "result": 20
}
```

### Example 2 — Power

```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"power","a":2,"b":8}'
```

Response — HTTP 200:

```json
{
  "result": 256
}
```

### Example 3 — Square Root

```bash
curl -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"sqrt","a":81}'
```

Response — HTTP 200:

```json
{
  "result": 9
}
```

### Example 4 — Division by Zero

```bash
curl -i -X POST http://localhost:8080/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"divide","a":10,"b":0}'
```

Response — HTTP 400:

```json
{
  "error": "division by zero is not allowed"
}
```

### HTTP Status Codes

| Status | Description |
| --- | --- |
| 200 OK | Successful request |
| 204 No Content | Successful CORS preflight |
| 400 Bad Request | Invalid request or mathematical operation |
| 403 Forbidden | Disallowed CORS preflight origin |
| 405 Method Not Allowed | Unsupported HTTP method |
| 413 Payload Too Large | Request body exceeds the size limit |

### Validation

The backend validates:

- Supported operation names
- Required operands
- Unexpected non-null second operands for unary operations
- Malformed JSON
- Unknown JSON fields
- Multiple JSON values in one request
- Division by zero
- Negative square roots
- Non-finite operands and results
- Request body size, limited to 4 KB

The frontend also validates input and application state,
handles API failures, and presents readable error messages.

The backend remains the authoritative source for arithmetic
execution and mathematical validation.

---

## Calculator Behavior

Forma supports standard mathematical precedence rather
than evaluating all operations immediately from left to right.

Examples:

| Expression | Result |
| --- | --- |
| 2 + 3 × 4 | 14 |
| 5 × 4 + 2 | 22 |
| 2 ^ 3 ^ 2 | 512 |

Exponentiation is right-associative.

The frontend determines the order of operations and sends
the individual arithmetic calculations to the backend.

This keeps arithmetic execution centralized in the API
while providing an intuitive calculator experience.

---

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| 0–9 | Enter digits |
| . or , | Decimal separator |
| + | Addition |
| - | Subtraction |
| * | Multiplication |
| / | Division |
| ^ | Power |
| % | Percentage |
| R | Square root |
| N | Toggle sign |
| A | Recall previous answer |
| Enter or = | Calculate |
| Backspace | Remove input |
| Escape or Delete | Clear |

Standard browser and system shortcuts are preserved.
Keyboard handling also avoids interfering with editable
elements and keyboard navigation.

---

## Testing

The project includes backend unit and HTTP handler tests,
frontend unit tests, component tests, and application
integration tests.

### Backend Tests

```bash
cd backend
go test ./...
```

Run with verbose output:

```bash
go test -v ./...
```

Generate coverage:

```bash
go test ./... -coverprofile=coverage.out
go tool cover -func=coverage.out
go tool cover -html=coverage.out -o coverage.html
```

Backend tests cover:

- All seven arithmetic operations
- Missing and invalid operands
- Mathematical edge cases
- JSON request validation
- HTTP methods and status codes
- API health responses
- CORS behavior
- Server configuration

### Frontend Tests

```bash
cd frontend
npm ci
npm test
```

Generate coverage:

```bash
npm run test:coverage
```

Run tests in watch mode:

```bash
npm run test:watch
```

Frontend tests cover:

- Calculator state and expression evaluation
- Operator precedence
- Keyboard interactions
- API communication and response validation
- Network and timeout errors
- Calculation history and persistence
- Theme preferences
- API health monitoring
- Component interactions
- Application-level integration scenarios

### Code Quality and Production Build

```bash
npm run lint
npm run build
```

The lint command checks application source files, tests,
and configuration files.

Both frontend and backend Docker builds also run automated
tests before producing their final runtime images.

---

## Test Coverage

### Backend

| Package | Statement Coverage |
| --- | ---: |
| Calculation engine | 100% |
| HTTP handlers | 97.7% |
| Server | 77.8% |
| Overall | 92.6% |

### Frontend

| Metric | Coverage |
| --- | ---: |
| Statements | 94.07% |
| Branches | 93.49% |
| Functions | 100% |
| Lines | 95.34% |

**Frontend test results:** 285 passed tests across
13 test files.

These coverage reports were generated during development
and are included in the repository.

### Coverage Reports

- [Backend HTML report](docs/backend-coverage.html)
- [Backend text report](docs/backend-coverage.txt)
- [Frontend HTML report](docs/frontend-coverage/index.html)
- [Frontend text report](docs/frontend-coverage.txt)
- [Frontend coverage summary](docs/frontend-coverage/coverage-summary.json)

For interactive HTML reports, open the files locally
after cloning the repository.

Coverage is used as an indicator of test completeness,
rather than as a substitute for meaningful test cases.

---

## Manual Verification

In addition to automated testing, the application was
manually verified using Postman, curl, and browser testing.

Verification included:

- All supported arithmetic operations
- Invalid API requests and mathematical errors
- Desktop and responsive mobile layouts
- Keyboard and calculator button interactions
- History and theme persistence
- Dockerized frontend and backend communication
- Backend availability monitoring
- Recovery after restarting the backend service

To verify the Docker reverse proxy:

```bash
curl http://localhost:5173/api/health
```

```bash
curl -X POST http://localhost:5173/api/calculate \
  -H "Content-Type: application/json" \
  -d '{"operation":"multiply","a":12,"b":8}'
```

Expected calculation response:

```json
{
  "result": 96
}
```

---

## Design Decisions

### React and TypeScript

React provides a component-based architecture, while
TypeScript makes API contracts, operation types, and
application state more explicit.

Custom hooks separate application behavior from UI components,
making individual features easier to test and maintain.

### Go Backend

Go was selected for its lightweight runtime, straightforward
HTTP support, and built-in testing tools.

The backend uses the Go standard library without requiring
an external web framework.

The calculation engine is separated from HTTP handlers,
allowing arithmetic behavior to be tested independently
of the transport layer.

### REST API

A REST API establishes a clear boundary between the frontend
and backend. JSON provides a simple and consistent format
for calculation requests, results, and errors.

### State Management

React hooks are sufficient for the current application scope.
An external state management library would introduce
unnecessary complexity for this project.

### Browser Storage

Calculation history and theme preferences are stored using
localStorage. This keeps the backend stateless and avoids
the operational overhead of a database.

### Error Handling and Reliability

Both application layers perform validation.

The API uses structured JSON error responses, request size
limits, server timeouts, and configurable CORS.

The frontend handles loading states, invalid responses,
request timeouts, network errors, and mathematical errors.

A periodic health check provides feedback about backend
availability and supports recovery without a page refresh.

### Docker and Nginx

Multi-stage builds keep the final runtime images separate
from development tools and build dependencies.

Docker Compose simplifies setup and coordinates the frontend
and backend services.

Nginx serves the compiled frontend and forwards API requests
through the internal Docker network. This avoids cross-origin
API requests in the containerized environment.

### User Interface

The interface prioritizes clarity, readable typography,
consistent spacing, and direct access to mathematical
operations.

Light and dark themes, responsive layouts, keyboard support,
and reusable calculation history improve the experience
beyond basic calculator functionality.

---

## Limitations and Trade-offs

- Arithmetic uses IEEE 754 floating-point numbers through
  JavaScript Number and Go float64. This is suitable for
  general-purpose calculations but not exact financial
  arithmetic.

- Operator precedence is managed by the frontend. The API
  accepts individual operations rather than complete
  mathematical expressions.

- Calculation history and theme preferences are specific
  to the current browser and are not synchronized across
  devices.

- Percentage uses a unary a / 100 calculation rather than
  context-sensitive percentage behavior.

- Frontend integration tests mock the API. End-to-end
  communication with the real backend was verified manually.

- The application is intended for local evaluation. Public
  deployment, authentication, rate limiting, and TLS
  termination are outside the scope of this assignment.

Potential future improvements include arbitrary-precision
arithmetic, automated browser-based end-to-end tests,
continuous integration, and further separation of expression
evaluation from calculator state management.

These improvements were intentionally left outside the
current scope to keep the application focused and maintainable.

---

## AI-Assisted Development

AI assistance was used during implementation,
debugging, test development, and documentation.

Development decisions, application behavior, and test
results were reviewed and manually verified throughout
the project.

Details of the AI-assisted development process and prompts
are documented in:

[AI Usage and Prompts](docs/AI_PROMPTS.md)

---

## Author

**Osman Berk An**

Developed as part of the Sezzle Junior Software Engineer
take-home assignment.
