# System Architecture Overview

## Executive Summary

The PC Shop Management System is a comprehensive retail management platform designed for PC and laptop shops. It features a modern microservices-inspired architecture with clear separation of concerns, real-time capabilities, and enterprise-grade reliability.

**Design Goals:**
- 99.9% uptime availability
- Horizontal scalability
- Real-time data synchronization
- Clear service boundaries
- Maintainable and testable codebase

---

## C4 Architecture Diagrams

### Level 1: Context Diagram

```mermaid
C4Context
    title PC Shop Management System - Context Diagram

    Person(owner, "Shop Owner", "Manages overall business operations")
    Person(manager, "Store Manager", "Manages daily operations and staff")
    Person(cashier, "Cashier", "Processes sales at POS")
    Person(warehouse, "Warehouse Staff", "Manages inventory and stock")
    Person(accountant, "Accountant", "Handles financial records")
    Person(customer, "Customer", "Purchases products")

    System_Boundary(system, "PC Shop Management System") {
        System(web_app, "Web Application", "Main management interface")
        System(pos_app, "POS Terminal", "Point of Sale interface")
        System(api, "REST API", "Backend services")
        System(ws, "WebSocket Gateway", "Real-time communication")
    }

    System_Ext(postgres, "PostgreSQL", "Primary database")
    System_Ext(redis, "Redis", "Cache and session store")
    System_Ext(email, "Email Service", "SMTP for notifications")

    Rel(owner, web_app, "Uses")
    Rel(manager, web_app, "Uses")
    Rel(cashier, pos_app, "Uses")
    Rel(warehouse, web_app, "Uses")
    Rel(accountant, web_app, "Uses")
    Rel(customer, cashier, "Interacts with")

    Rel(web_app, api, "HTTP/REST")
    Rel(pos_app, api, "HTTP/REST")
    Rel(web_app, ws, "WebSocket")
    Rel(pos_app, ws, "WebSocket")
    Rel(api, postgres, "SQL")
    Rel(api, redis, "Cache/Sessions")
    Rel(api, email, "SMTP")
```

### Level 2: Container Diagram

```mermaid
C4Container
    title PC Shop Management System - Container Diagram

    Person(user, "User", "Any system user")

    Container_Boundary(boundary, "Application Containers") {
        Container(web, "Web Application", "React + Vite", "Management UI for owners, managers, warehouse")
        Container(pos, "POS Terminal", "React + Vite", "Optimized POS interface for cashiers")
        Container(api, "API Server", "NestJS", "RESTful API and business logic")
        Container(ws, "WebSocket Gateway", "NestJS + Socket.IO", "Real-time event distribution")
    }

    Container_Boundary(data, "Data Stores") {
        ContainerDb(db, "PostgreSQL", "Relational Database", "Primary data storage")
        ContainerDb(redis, "Redis", "In-Memory Store", "Caching, sessions, pub/sub")
        ContainerDb(search, "Meilisearch", "Search Engine", "Product search")
        ContainerDb(storage, "MinIO/S3", "Object Storage", "Product images, documents")
    }

    Container_Ext(smtp, "SMTP Server", "Email delivery")

    Rel(user, web, "HTTPS")
    Rel(user, pos, "HTTPS")
    Rel(web, api, "HTTPS/REST")
    Rel(pos, api, "HTTPS/REST")
    Rel(web, ws, "WebSocket")
    Rel(pos, ws, "WebSocket")
    Rel(api, db, "SQL/Prisma ORM")
    Rel(api, redis, "Redis Protocol")
    Rel(api, search, "Search API")
    Rel(api, storage, "S3 API")
    Rel(api, smtp, "SMTP")
    Rel(ws, redis, "Pub/Sub")
```

### Level 3: Component Diagram (API Server)

```mermaid
C4Component
    title API Server - Component Diagram

    Container_Boundary(api, "API Server") {
        Component(auth, "Auth Module", "NestJS Module", "JWT authentication, user management")
        Component(products, "Products Module", "NestJS Module", "Product CRUD, categories, brands")
        Component(inventory, "Inventory Module", "NestJS Module", "Stock management, movements")
        Component(sales, "Sales Module", "NestJS Module", "Sales processing, invoices")
        Component(pos, "POS Module", "NestJS Module", "POS-specific operations")
        Component(customers, "Customers Module", "NestJS Module", "CRM, loyalty program")
        Component(employees, "Employees Module", "NestJS Module", "Staff management, commissions")
        Component(warehouse, "Warehouse Module", "NestJS Module", "Locations, transfers")
        Component(reports, "Reports Module", "NestJS Module", "Analytics, dashboards")
        Component(accounting, "Accounting Module", "NestJS Module", "Ledgers, journals")
        Component(settings, "Settings Module", "NestJS Module", "System configuration")
        
        Component(gateway, "WebSocket Gateway", "Socket.IO", "Real-time events")
        Component(prisma, "Prisma Service", "ORM", "Database access layer")
        Component(cache, "Cache Service", "Redis", "Caching layer")
    }

    Rel(auth, prisma, "Uses")
    Rel(products, prisma, "Uses")
    Rel(inventory, prisma, "Uses")
    Rel(sales, prisma, "Uses")
    Rel(pos, prisma, "Uses")
    Rel(customers, prisma, "Uses")
    Rel(employees, prisma, "Uses")
    Rel(warehouse, prisma, "Uses")
    Rel(reports, prisma, "Uses")
    Rel(accounting, prisma, "Uses")
    Rel(settings, prisma, "Uses")
    
    Rel(inventory, gateway, "Emits events")
    Rel(sales, gateway, "Emits events")
    Rel(pos, gateway, "Emits events")
    
    Rel(products, cache, "Uses")
    Rel(inventory, cache, "Uses")
    Rel(sales, cache, "Uses")
```

---

## Technology Stack

### Backend
| Component | Technology | Purpose |
|-----------|------------|---------|
| Framework | NestJS 10.x | API framework with DI |
| Language | TypeScript 5.x | Type-safe development |
| ORM | Prisma 5.x | Database access |
| Database | PostgreSQL 16 | Primary data store |
| Cache | Redis 7.x | Sessions, caching, pub/sub |
| Search | Meilisearch 1.7 | Full-text search |
| WebSocket | Socket.IO 4.x | Real-time communication |
| Validation | class-validator | Request validation |
| Auth | Passport + JWT | Authentication |
| Docs | Swagger/OpenAPI | API documentation |

### Frontend
| Component | Technology | Purpose |
|-----------|------------|---------|
| Framework | React 18.x | UI framework |
| Build Tool | Vite 5.x | Fast bundling |
| UI Library | Material-UI 5.x | Component library |
| State | Zustand 4.x | State management |
| Data Fetching | TanStack Query 5.x | Server state |
| Routing | React Router 6.x | Client routing |
| Forms | React Hook Form 7.x | Form handling |
| Validation | Zod 3.x | Schema validation |
| Charts | Recharts 2.x | Data visualization |
| Tables | TanStack Table 8.x | Data tables |
| WebSocket | Socket.IO Client | Real-time connection |

### Infrastructure
| Component | Technology | Purpose |
|-----------|------------|---------|
| Container | Docker 24.x | Containerization |
| Orchestration | Docker Compose | Local development |
| Storage | MinIO | S3-compatible storage |
| Reverse Proxy | Nginx | Load balancing, SSL |
| Monitoring | Winston | Logging |

---

## System Architecture Principles

### 1. Microservices-Inspired Design

While deployed as a monolith for simplicity, the system follows microservices principles:
- **Bounded Contexts:** Each module has clear responsibilities
- **Independent Deployability:** Modules can be extracted to services
- **Well-Defined APIs:** Internal and external API contracts
- **Database per Service Pattern:** Logical separation via schemas

### 2. Event-Driven Architecture

```mermaid
flowchart LR
    subgraph Events
        A[Inventory Change] --> B[WebSocket Gateway]
        C[Sale Completed] --> B
        D[Low Stock] --> B
    end
    
    subgraph Consumers
        B --> E[Web Dashboard]
        B --> F[POS Terminal]
        B --> G[Mobile App]
        B --> H[Notification Service]
    end
```

### 3. Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Web as Web App
    participant API as API Server
    participant DB as PostgreSQL
    participant Cache as Redis
    participant WS as WebSocket

    User->>Web: Request data
    Web->>API: HTTP GET
    API->>Cache: Check cache
    alt Cache hit
        Cache-->>API: Return cached data
    else Cache miss
        API->>DB: Query database
        DB-->>API: Return results
        API->>Cache: Store in cache
    end
    API-->>Web: JSON response
    Web-->>User: Display data
    
    Note over API,WS: Real-time update
    API->>WS: Emit event
    WS->>Web: Push notification
    Web->>User: Update UI
```

### 4. Security Architecture

```mermaid
flowchart TD
    subgraph Security Layers
        A[Client] -->|HTTPS| B[Nginx]
        B -->|Rate Limiting| C[API Gateway]
        C -->|JWT Validation| D[Auth Guard]
        D -->|Role Check| E[Resource Handler]
        E -->|Input Validation| F[Business Logic]
        F -->|Parameterized| G[(Database)]
    end
    
    style A fill:#e1f5fe
    style G fill:#f3e5f5
```

**Security Measures:**
- HTTPS/TLS encryption
- JWT-based authentication
- Role-based access control (RBAC)
- Input validation and sanitization
- SQL injection prevention (Prisma ORM)
- Rate limiting
- CORS configuration
- Security headers (Helmet)

---

## Scalability Strategy

### Horizontal Scaling

```mermaid
flowchart LR
    subgraph Load Balancer
        LB[Nginx]
    end
    
    subgraph API Instances
        API1[API Instance 1]
        API2[API Instance 2]
        API3[API Instance 3]
    end
    
    subgraph Data Layer
        DB[(PostgreSQL<br/>Primary)]
        DB_REPLICA[(PostgreSQL<br/>Replica)]
        REDIS[(Redis Cluster)]
    end
    
    LB --> API1
    LB --> API2
    LB --> API3
    
    API1 --> DB
    API2 --> DB
    API3 --> DB
    
    API1 --> REDIS
    API2 --> REDIS
    API3 --> REDIS
    
    DB -.-> DB_REPLICA
```

### Caching Strategy

1. **L1 Cache:** In-memory (per instance)
2. **L2 Cache:** Redis (shared)
3. **CDN:** Static assets

### Database Scaling

1. **Read Replicas:** For read-heavy operations
2. **Connection Pooling:** Prisma connection pool
3. **Query Optimization:** Indexed queries, pagination

---

## Reliability & Fault Tolerance

### Uptime Strategy (99.9%)

```mermaid
flowchart TD
    subgraph Health Checks
        HC1[API Health]
        HC2[Database Health]
        HC3[Redis Health]
    end
    
    subgraph Recovery
        R1[Auto-restart]
        R2[Fallback Cache]
        R3[Queue Retry]
    end
    
    HC1 --> R1
    HC2 --> R2
    HC3 --> R3
```

### Failure Handling

| Failure Type | Mitigation |
|--------------|------------|
| Database down | Read from cache, queue writes |
| Redis down | Direct database access |
| API instance down | Load balancer failover |
| WebSocket disconnect | Auto-reconnect, polling fallback |

---

## Deployment Architecture

### Development

```mermaid
flowchart TB
    subgraph Developer Machine
        Docker[Docker Desktop]
        subgraph Containers
            Postgres[PostgreSQL]
            Redis[Redis]
            Meili[Meilisearch]
            MinIO[MinIO]
        end
        App[Local App]
    end
    
    App --> Postgres
    App --> Redis
    App --> Meili
    App --> MinIO
```

### Production

```mermaid
flowchart TB
    subgraph Cloud Provider
        LB[Load Balancer]
        
        subgraph App Tier
            API1[API Server 1]
            API2[API Server 2]
        end
        
        subgraph Data Tier
            RDS[(Managed PostgreSQL)]
            ElastiCache[(Managed Redis)]
            S3[Object Storage]
        end
    end
    
    LB --> API1
    LB --> API2
    API1 --> RDS
    API2 --> RDS
    API1 --> ElastiCache
    API2 --> ElastiCache
    API1 --> S3
    API2 --> S3
```

---

## Monitoring & Observability

### Logging Strategy

```
Application Logs → Winston → File/Console → Log Aggregator
Access Logs → Nginx → File → Log Aggregator
Error Logs → Winston → Sentry/Error Tracking
```

### Metrics to Track

- API response times (p50, p95, p99)
- Error rates by endpoint
- Database query performance
- Cache hit/miss ratios
- WebSocket connection counts
- Active users by role

### Health Check Endpoints

- `/health` - Basic health check
- `/health/ready` - Readiness probe
- `/health/live` - Liveness probe

---

## Data Model Overview

### Core Entities

```mermaid
erDiagram
    USER ||--o{ EMPLOYEE : has
    EMPLOYEE ||--o{ SALE : processes
    CUSTOMER ||--o{ SALE : makes
    LOCATION ||--o{ INVENTORY : contains
    PRODUCT ||--o{ INVENTORY : tracked_in
    PRODUCT ||--o{ SALE_ITEM : sold_as
    SALE ||--o{ SALE_ITEM : contains
    SALE ||--o{ PAYMENT : paid_by
    WAREHOUSE ||--o{ WAREHOUSE_ZONE : has
    WAREHOUSE_ZONE ||--o{ WAREHOUSE_AISLE : has
    WAREHOUSE_AISLE ||--o{ WAREHOUSE_RACK : has
    WAREHOUSE_RACK ||--o{ WAREHOUSE_SHELF : has
    WAREHOUSE_SHELF ||--o{ BIN : has
    BIN ||--o{ INVENTORY : stores
```

---

## API Design Principles

1. **RESTful Conventions:** Standard HTTP methods and status codes
2. **Versioning:** URL-based versioning (`/api/v1/`)
3. **Pagination:** Cursor or offset-based
4. **Filtering:** Query parameters for filters
5. **Sorting:** `sort` and `order` parameters
6. **Error Format:** Consistent error response structure
7. **Rate Limiting:** Per-endpoint and global limits

---

## Testing Strategy

```mermaid
flowchart LR
    subgraph Test Pyramid
        E2E[E2E Tests<br/>Few]
        INT[Integration Tests<br/>Some]
        UNIT[Unit Tests<br/>Many]
    end
    
    UNIT --> INT
    INT --> E2E
```

### Test Coverage Targets

| Test Type | Coverage Target | Tools |
|-----------|-----------------|-------|
| Unit Tests | 80%+ | Jest |
| Integration Tests | Critical paths | Jest + Supertest |
| E2E Tests | Key user flows | Jest + Playwright |

---

## Future Considerations

### Potential Microservices Extraction

1. **Auth Service:** Centralized authentication
2. **Notification Service:** Email, SMS, push notifications
3. **Report Service:** Async report generation
4. **Search Service:** Dedicated search infrastructure
5. **File Service:** Media handling and storage

### Technology Upgrades

- GraphQL API layer
- Event sourcing for audit trails
- CQRS for complex queries
- Kubernetes for orchestration
- Service mesh for inter-service communication

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0.0 | 2024-01-15 | System Architect | Initial architecture |
| 1.1.0 | 2024-03-02 | System Architect | Added WebSocket gateway |
