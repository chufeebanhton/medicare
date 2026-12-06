# MediCare – Client Development Guide

## 1. Project Overview

MediCare is a web application frontend built with:

- HTML
- CSS
- TypeScript
- Vite

The project prioritizes clean architecture, modular code, maintainability, and clear separation of responsibilities.

## 2. Technology Constraints

STRICT RULES:

- Use plain HTML, CSS, and TypeScript.
- Use Vite as the development and build tool.
- Do NOT use React, Vue, Angular, or other frontend frameworks.
- Do NOT introduce external UI libraries or component libraries.
- Prefer native DOM APIs.
- Use TypeScript for application logic.
- Do not use `innerHTML` for rendering UI. Prefer `document.createElement()`, `textContent`, and native DOM methods.
- Do not introduce unnecessary dependencies.

## 3. Project Structure

```text
client/
├── index.html
├── login.html
│
├── src/
│   ├── main.ts
│   │
│   ├── features/
│   │   └── auth/
│   │       ├── index.ts
│   │       ├── authElements.ts
│   │       ├── authMode.ts
│   │       ├── authForm.ts
│   │       ├── authValidation.ts
│   │       └── components/
│   │           └── calendar.ts
│   │
│   ├── components/
│   │   └── Shared UI components
│   │
│   ├── services/
│   │   └── API communication
│   │
│   ├── types/
│   │   └── Shared TypeScript types
│   │
│   ├── utils/
│   │   └── Shared utility functions
│   │
│   └── styles/
│       ├── main.css
│       └── login.css
│
├── vite.config.ts
├── package.json
└── tsconfig.json
```

## 4. Architecture Rules

### 4.1 Feature-based Architecture

Organize application code by business features.

Examples:
- `features/auth/`: Authentication.
- `features/patient/`: Patient management.
- `features/doctor/`: Doctor management.
- `features/appointment/`: Appointment management.

Each feature should manage its own business logic and internal components.

### 4.2 Shared Components

The root `components/` directory is reserved for UI components that are reusable across multiple features.

Examples:
- Header
- Sidebar
- Modal
- Button
- Reusable form elements

Do not move feature-specific components into shared components without a real reuse requirement.

### 4.3 Services

The `services/` directory handles communication with backend APIs.

Responsibilities:
- Send HTTP requests.
- Handle API responses.
- Centralize API configuration.
- Handle communication errors.

UI components must not directly implement API communication logic.

### 4.4 Types

The `types/` directory contains shared TypeScript interfaces and type definitions.

Use explicit types for:
- API responses.
- Entities.
- Function parameters.
- Function return values.

Avoid unnecessary use of `any`.

### 4.5 Utils

The `utils/` directory contains independent reusable helper functions.

Examples:
- Date formatting.
- String formatting.
- Data conversion.

Do not put business-specific logic in shared utility files.

## 5. Coding Standards

### 5.1 Single Responsibility Principle

Each module should have one primary responsibility.

Avoid placing unrelated logic in a single file.

### 5.2 Encapsulation

Keep internal state and implementation details inside their respective modules.

Expose only the functions and types that other modules need.

### 5.3 Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Folders | camelCase or lowercase | `auth/` |
| TypeScript files | camelCase | `authForm.ts` |
| CSS files | lowercase | `login.css` |
| Variables | camelCase | `phoneInput` |
| Functions | camelCase | `validateForm()` |
| Classes | PascalCase | `AuthController` |
| Interfaces / Types | PascalCase | `Patient`, `ApiResponse` |
| Constants | UPPER_SNAKE_CASE for true global constants | `API_BASE_URL` |
| CSS classes | kebab-case | `auth-card` |

### 5.4 TypeScript

- Prefer `const` over `let` when reassignment is unnecessary.
- Avoid global variables.
- Use interfaces and types where appropriate.
- Avoid unnecessary type assertions and `@ts-ignore`.
- Handle nullable DOM elements explicitly.
- Export only what other modules need.

### 5.5 CSS

- Use external CSS files.
- Use kebab-case for class names.
- Avoid inline styles.
- Avoid unnecessary duplicate selectors.
- Use CSS variables for shared colors, spacing, and design tokens.
- Keep feature-specific styles separate from global styles.

## 6. Module Import Rules

- Use ES Modules (`import` / `export`).
- Avoid circular dependencies.
- Avoid importing internal files from unrelated features.
- Shared modules must not depend on specific feature implementations.
- Keep dependencies explicit.

## 7. Development Rules for Git Tasks

When implementing a task:

1. Read the existing project structure.
2. Understand the current implementation before changing code.
3. Identify the files related to the assigned task.
4. Reuse existing modules when appropriate.
5. Do not modify unrelated features.
6. Do not overwrite existing implementations without understanding their purpose.
7. Do not create unnecessary files or abstractions.
8. Ensure TypeScript compilation and Vite build succeed.

## 8. Copilot Instructions

Before generating or modifying code:

1. Read this `clientguide.md`.
2. Inspect relevant existing source files.
3. Follow the established project architecture.
4. Respect all technology constraints.
5. Do not invent APIs or backend functionality that has not been defined.
6. Do not generate entire features when only a specific task is requested.
7. Explain which files need to be created or modified before making substantial changes.
8. Keep implementation understandable and maintainable.
9. Do not silently change existing business rules.
10. If requirements are unclear, ask for clarification instead of making assumptions.

## 9. Definition of Done

A frontend task is considered complete when:

- The implementation meets the assigned requirements.
- Existing functionality is not unintentionally broken.
- Code follows the project architecture.
- No prohibited libraries or frameworks are introduced.
- TypeScript has no relevant compilation errors.
- Vite build succeeds.
- Changes are limited to the assigned scope.
