# API RPG - Architecture Overview

## System Overview

The **API RPG** is a NestJS-based character management API that demonstrates enterprise-grade architecture patterns. It implements a clean, domain-driven design with robust error handling and comprehensive testing.

**Tech Stack**: NestJS + TypeScript + TypeORM + SQLite + fp-ts + Winston

## Architectural Patterns

### 1. Domain-Driven Design (DDD)

```
src/modules/characters/
├── domain/           # Core business logic
│   ├── entities/     # Domain entities with business rules
│   ├── value-objects/# Immutable value objects with validation
│   ├── repositories/ # Abstract repository interfaces
│   └── events/      # Domain events
├── usecases/        # Application layer orchestration
├── repository/      # Infrastructure implementation
├── dto/            # Input/output contracts
└── events/         # Event handlers
```

**Key Components:**
- **Character Entity**: Factory method with `fp-ts Either` validation
- **Value Objects**: `CharacterName`, `Attributes`, `Vocation`, `CharacterStatus` with Zod validation
- **Repository Pattern**: Abstract interfaces with concrete TypeORM implementation
- **Domain Events**: `CharacterCreated`, `CharacterAttributesUpdated`, etc.

### 2. Clean Architecture Layers

```
Controllers → Use Cases → Domain → Infrastructure
```

- **Controllers**: HTTP request handling and response mapping
- **Use Cases**: Business logic orchestration and transaction boundaries
- **Domain**: Core business rules and entities (infrastructure-agnostic)
- **Infrastructure**: Database, external services, and technical concerns

### 3. Functional Programming Practices

- **Error Handling**: Consistent use of `fp-ts Either<Error[], Success>` pattern
- **Type Safety**: Strict TypeScript with comprehensive type definitions
- **Immutability**: Value objects and entities designed for immutability
- **Validation**: Runtime validation with Zod schemas

### 4. Event-Driven Architecture

- **Domain Events**: Emitted on entity state changes
- **Event Handlers**: Decoupled side effects (logging, notifications)
- **CQRS Pattern**: Separation of command and query responsibilities

## Cross-Cutting Concerns

### Observability

```typescript
// Structured logging with correlation tracking
@LogContext({ operation: 'character_creation' })
async execute(dto: CreateCharacterDto) {
  this.logger.info('Creating character', { name: dto.name });
}
```

- **Winston Logger**: Multi-transport logging with daily rotation
- **Request Context**: AsyncLocalStorage for correlation ID propagation
- **Metrics**: Application and business metrics collection

### Security & Validation

- **Input Validation**: Class-validator DTOs + Zod value objects
- **Rate Limiting**: Throttler with configurable limits
- **Security Headers**: Helmet middleware
- **Type Safety**: Strict TypeScript compilation

### API Design

```
POST   /characters              # Create character
GET    /characters              # List (paginated)
GET    /characters/:id          # Get by ID
PATCH  /characters/:id/name     # Update name
PATCH  /characters/:id/status   # Update status
PATCH  /characters/:id/attributes # Update attributes
DELETE /characters/:id          # Soft delete
```

- **RESTful Design**: Resource-based URLs with proper HTTP verbs
- **Swagger Documentation**: Auto-generated OpenAPI specs
- **Pagination**: Cursor-based pagination with metadata

## Testing Strategy

### Multi-Level Testing

1. **Unit Tests**: Use case logic with mocked dependencies
2. **Integration Tests**: Repository layer with in-memory database
3. **E2E Tests**: Full HTTP request/response cycles

```typescript
// Test setup with in-memory SQLite
const dataSource = new DataSource({
  type: 'sqlite',
  database: ':memory:',
  entities: [CharacterOrmSQLiteEntity],
  synchronize: true,
  dropSchema: true,
});
```

### Test Patterns

- **Test Doubles**: Strategic mocking of external dependencies
- **Factory Methods**: Faker.js for test data generation
- **Boundary Testing**: Edge cases and validation limits
- **Error Scenarios**: Comprehensive error handling validation

## Configuration Management

```typescript
// Environment validation with Zod
export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.string().transform(Number).pipe(z.number().min(1).max(65535)),
  DATABASE_PATH: z.string().default('database.sqlite'),
});
```

---

## Improvement Observations

> **Note**: The following observations represent areas for enhancement in a real-world application. The current implementation choices were made for demonstration/testing purposes.

### High Priority Improvements

1. **Database Optimization**
   - Replace SQLite with PostgreSQL/MySQL for scalability
   - Add proper indexing strategy for query optimization
   - Implement connection pooling and query optimization

2. **Authentication & Authorization**
   - JWT-based authentication
   - Role-based access control (RBAC)

3. **Query Optimization**
   - Resolve N+1 query patterns in use cases
   - Implement efficient pagination strategies
   - Add database query monitoring and optimization

4. **Configuration Management**
   - Environment-based rate limiting configuration

5. **Error Handling Consistency**
   - Standardize HTTP status codes across use cases
   - Implement custom exception hierarchy

6. **Performance Enhancements**
   - Redis caching layer for frequently accessed data
   - Query result caching with TTL strategies
   - Database query optimization strategies

7. **Advanced Observability**
   - Custom metrics for business events
   - Distributed tracing for request flows
   - Automated monitoring and alerting

8. **API Evolution**
   - API versioning strategy for backward compatibility
   - GraphQL endpoint for flexible data fetching
   - Webhook system for real-time notifications

### Testing Enhancements

9. **Security Testing**
   - Penetration testing for API endpoints
   - Rate limiting validation tests
   - Input sanitization verification

10. **Performance Testing**
   - Load testing with realistic data volumes
   - Database performance benchmarking
   - Memory leak detection and profiling

11. **Integration Coverage**
   - End-to-end workflow testing
   - Error recovery scenario testing

