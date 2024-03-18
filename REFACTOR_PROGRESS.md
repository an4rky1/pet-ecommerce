# Microservices Refactoring Progress

## Current Architecture Audit

### Overview
The project is a monorepo using Nx, containing multiple microservices (auth-service, cart-service, category-service, notification-service, order-service, payment-service, product-service, user-service) and an API gateway. Each service is a NestJS application.

### Observed Issues
1. **Inconsistent Folder Structures**: While most services follow a similar pattern (src/app with module, service, controller), some services have additional files or different arrangements (e.g., order-service has a webpack.config.js and jest.config.cts, while others use different config extensions).
2. **Redundant Code**: Each service has its own `env.schema.ts`, `main.ts`, and similar boilerplate in `app.module.ts` (importing the same core and shared modules).
3. **Naming Conventions**: Configuration files vary in naming (e.g., `jest.config.ts` vs `jest.config.cts`, `eslint.config.mjs` vs others).
4. **Shared Libraries**: The `libs` directory contains `shared`, `core`, `contracts`, and `modules`, but it's unclear how consistently they are used across services.
5. **TypeScript Configuration**: Each service has its own `tsconfig.app.json`, `tsconfig.json`, and `tsconfig.spec.json`, which may lead to inconsistencies.
6. **Error Handling and Logging**: Not yet audited, but likely inconsistent across services.
7. **Service-to-Service Communication**: Likely using a mix of gRPC (as seen in auth-service) and potentially HTTP/Kafka, but needs audit.

### Root Causes
- Lack of a enforced standard service template.
- Inconsistent use of Nx generators or manual creation of services.
- Shared libraries may not be fully utilized, leading to duplication.

## The Target Standard

### Folder Structure for Each Service
```
apps/<service-name>/
├── src/
│   ├── app/
│   │   ├── app.module.ts
│   │   ├── app.service.ts
│   │   ├── app.controller.ts
│   │   ├── dto/ (if applicable)
│   │   ├── interfaces/ (if applicable)
│   │   └── ... (service-specific modules)
│   ├── assets/
│   ├── env.schema.ts
│   └── main.ts
├── test/ (or remain in src/**/*.spec.ts)
├── package.json
├── tsconfig.app.json
├── tsconfig.json
├── tsconfig.spec.json
├── jest.config.[jt]s
├── eslint.config.[jt]s
└── (optional) webpack.config.js (if needed for custom builds)
```

### Standardized Elements
1. **Core Imports**: Each service should import from `@org/core` and `@org/shared` consistently.
2. **Environment**: Use a consistent `env.schema.ts` that validates required environment variables.
3. **Main File**: `main.ts` should bootstrap the NestJS application with a consistent pattern (e.g., using `NestFactory.create` and setting up global pipes, filters, interceptors).
4. **App Module**: Should import only the necessary core and shared modules, plus any service-specific modules.
5. **Configuration Files**: 
   - Use `.ts` extension for Jest and ESLint config (unless there's a reason to use `.js` or `.mjs`).
   - Keep Jest and ESLint configs as minimal as possible, extending from root configs where applicable.
6. **TypeScript**: Extend from a base `tsconfig.base.json` in the root, with service-specific overrides only when necessary.
7. **Shared Libraries**: 
   - `@org/shared` should contain utilities, constants, interfaces, and config helpers used across services.
   - `@org/core` should contain NestJS modules (DatabaseModule, GrpcModule, RedisModule, HealthModule, CryptoModule, etc.) that are commonly used.
   - Avoid duplicating logic in services that exists in shared or core.

### Guidelines
- **No `any` types**: Use strict TypeScript.
- **Error Handling**: Use a global exception filter and consistent error response format.
- **Logging**: Use a consistent logger (e.g., NestJS built-in or a shared logger module).
- **Service Communication**: Prefer gRPC for internal service-to-service communication, with shared protobuf definitions in `libs/contracts` or `libs/modules`.
- **Documentation**: Each service should have a README.md in its directory explaining its purpose, environment variables, and how to run it.

## Granular TODO List

### Phase 1: Audit and Planning
- [x] Audit all microservices for structure and inconsistencies.
- [ ] Document specific inconsistencies per service (to be filled in as we go).
- [ ] Define the exact target structure and conventions (done above).

### Phase 2: Refactoring Services
#### Auth Service
- [ ] Standardize folder structure (if needed).
- [ ] Ensure consistent use of shared/core modules.
- [ ] Update config files to match standard (Jest, ESLint, TSConfig).
- [ ] Remove any redundant code or duplication.
- [ ] Check for `any` types and replace with proper types.

#### Cart Service
- [x] Standardize folder structure (if needed).
- [x] Ensure consistent use of shared/core modules.
- [x] Update config files to match standard (Jest, ESLint, TSConfig).
- [x] Remove any redundant code or duplication.
- [x] Check for `any` types and replace with proper types.

#### Category Service
- [ ] Same as above.

#### Notification Service
- [ ] Same as above.

#### Order Service
- [x] Standardize folder structure (if needed).
- [x] Ensure consistent use of shared/core modules.
- [x] Update config files to match standard (Jest, ESLint, TSConfig).
- [x] Remove any redundant code or duplication.
- [x] Check for `any` types and replace with proper types.

#### Payment Service
- [ ] Same as above.

#### Product Service
- [ ] Same as above.

#### User Service
- [ ] Same as above.

#### API Gateway
- [ ] Same as above (though it may have different responsibilities).

### Phase 3: Shared Libraries
- [ ] Audit `libs/shared` for useful utilities and ensure they are complete and consistent.
- [ ] Audit `libs/core` for NestJS modules and ensure they are generic enough for all services.
- [ ] Move any duplicated code from services to appropriate shared libraries.
- [ ] Ensure `libs/contracts` contains protobuf definitions for gRPC services.
- [ ] Update `libs/modules` if it contains feature modules that can be shared.

### Phase 4: Configuration Unification
- [ ] Create a base `tsconfig.base.json` if not already present (it is present, but ensure services extend it correctly).
- [ ] Create base Jest and ESLint configurations in the root, and have services extend them.
- [ ] Ensure `package.json` files have consistent scripts and dependencies where applicable.

### Phase 5: Code Quality
- [ ] Run linting and fix errors across all services.
- [ ] Ensure TypeScript strictness is enabled in all tsconfigs.
- [ ] Remove any remaining `any` types.
- [ ] Implement consistent error handling and logging.

### Phase 6: Testing
- [ ] Ensure unit tests are in place and passing.
- [ ] Consider adding integration tests for service communication.

## Done/Ongoing Section

### Session 1 (Started at 2026-04-27T15:02:50+03:00)
- [x] Initial directory scan and analysis of service structures.
- [x] Created REFACTOR_PROGRESS.md with audit, target standard, and TODO list.
- [x] Refactored order-service: added env.schema.ts, updated main.ts and app.module.ts to match standard pattern.
- [x] Verified cart-service already matches standard structure (env.schema.ts, main.ts, app.module.ts, config files, no any types).
- [ ] Continue refactoring other services (auth-service, category-service, etc.).

### Ongoing Tasks
- None yet.

### Completed Tasks
- Add env.schema.ts to order-service
- Update order-service main.ts to match standard pattern
- Update order-service app.module.ts to import core and shared modules
- Standardize config files (jest, eslint, tsconfig) for order-service
- Check for any types in order-service
- Remove any redundant code or duplication in order-service
- Check and standardize webpack.config.js for order-service
- Verify cart-service structure and consistency
