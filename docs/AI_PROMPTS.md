# AI Usage and Prompts

## Overview

ChatGPT was used as a development assistant to support
implementation, review technical approaches, investigate
errors, and accelerate time-consuming development tasks,
particularly automated testing and Docker configuration.

Suggested solutions were reviewed, adapted where necessary,
and validated through local development, automated tests,
and manual verification.


## 1. Implementation Support

### Prompt 1 — Mathematical Edge Cases

What edge cases should be considered when implementing
arithmetic operations in Go, particularly division by zero,
negative square roots, and non-finite results?

### Prompt 2 — API Integration

Review the frontend API communication approach.
Are there any improvements to consider for request
timeouts, network errors, and response validation?

### Prompt 3 — Operator Precedence

What is a suitable approach for managing mathematical
operator precedence and right-associative exponentiation
while keeping arithmetic execution in the backend?

### Prompt 4 — Browser Storage

What potential edge cases should be considered when
persisting calculation history and theme preferences
using localStorage?

### Prompt 5 — Keyboard Interactions

How can calculator keyboard shortcuts be handled without
interfering with standard browser shortcuts, editable
elements, and keyboard navigation?

## 2. Testing and Coverage

### Prompt 6 — Backend Unit Tests

Suggest relevant test scenarios for the supported
arithmetic operations, including boundary conditions,
invalid operands, and mathematical errors.

Assist with writing repetitive unit test code using
Go's testing package.

### Prompt 7 — HTTP Handler Tests

Review the REST API endpoints and suggest additional
test cases for JSON validation, HTTP status codes,
unsupported methods, and CORS behavior.

### Prompt 8 — Frontend Test Configuration

What configuration is required to integrate Vitest,
React Testing Library, jsdom, and V8 coverage reporting
into the existing React and TypeScript project?

### Prompt 9 — React Hook Tests

Assist with writing test cases for calculator state,
operator precedence, history persistence, theme
preferences, and keyboard interactions.

Identify additional edge cases that may have been missed.

### Prompt 10 — Component and Integration Tests

Generate repetitive test code for component interactions
and application-level scenarios, including calculator
buttons, keyboard input, history, and error recovery.

### Prompt 11 — API Service Tests

What is the most appropriate way to mock API requests,
network failures, timeouts, and invalid responses in
frontend unit tests?

### Prompt 12 — Coverage Review

Review the backend and frontend coverage reports.
Identify meaningful gaps and determine whether additional
test cases would improve the reliability of the application.

## 3. Debugging

### Prompt 13 — TypeScript Configuration

Investigate the TypeScript configuration warnings and
suggest a compatible solution without changing existing
application functionality.

### Prompt 14 — Frontend Test Failures

Review the failing test output and help identify whether
the issue originates from application behavior, test
expectations, or test configuration.

### Prompt 15 — Docker Build Error

What is causing the following Docker build error?

    failed to read dockerfile:
    open Dockerfile: no such file or directory

The issue was resolved by correcting the Dockerfile
location and filename.

### Prompt 16 — Docker Lint Error

Why does npm run lint succeed locally but fail inside
the Docker build when files under node_modules appear
in the lint output?

The lint command was adjusted to explicitly target
application source and configuration files without
disabling existing lint rules.

## 4. Docker Configuration

### Prompt 17 — Backend Dockerfile

What is a suitable multi-stage Docker configuration
for a lightweight Go REST API?

Consider build-time testing, non-root execution,
runtime image size, and health checks.

### Prompt 18 — Frontend Dockerfile

Assist with preparing a multi-stage Dockerfile for
the React and TypeScript application, including
dependency installation, linting, automated tests,
production build, and Nginx configuration.

### Prompt 19 — Nginx Reverse Proxy

How should Nginx be configured to serve the compiled
frontend and forward API requests to the Go backend
through the internal Docker network?

### Prompt 20 — Docker Compose

Review the Docker Compose configuration for connecting
the frontend and backend services.

Check port mappings, startup dependencies, health checks,
and internal network communication.

## 5. Verification

AI-assisted suggestions and code were validated through:

- Backend unit and HTTP handler tests.
- Frontend unit, component, and integration tests.
- Manual API testing using Postman and curl.
- Desktop and responsive browser testing.
- Docker image builds and container execution.
- Docker Compose integration testing.
- Backend failure and recovery testing.

Final automated testing results:

| Metric | Result |
| --- | ---: |
| Backend statement coverage | 92.60% |
| Frontend statement coverage | 94.07% |
| Frontend branch coverage | 93.49% |
| Frontend function coverage | 100% |
| Frontend line coverage | 95.34% |
| Passing frontend tests | 285/285 |

AI assistance helped reduce the time spent on repetitive
implementation tasks, test development, troubleshooting,
and configuration.

All submitted code and documentation are the
responsibility of the developer.

This document contains selected prompt summaries rather
than a complete or verbatim conversation transcript.

## Author

Osman Berk An

Sezzle Junior Software Engineer Take-Home Assignment
