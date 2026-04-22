# E-Tender Platform — Viva / Demo Preparation Guide

## Project Overview (30-second pitch)
> "E-Tender Platform is a secure, full-stack web application built with Angular 18, Spring Boot 3, and MySQL.
> It digitises the government tendering lifecycle — from tender creation and bid submission through
> document verification, contract allotment, and reporting — using JWT-based role-based access control
> for ADMIN and SUPPLIER roles."

---

## Architecture Diagram (verbal description)

```
Browser (Angular 18)
  │  Reactive Forms, Router, Guards, JWT Interceptor
  │
  ▼  HTTP (REST / JSON)
Spring Boot 3  ──►  Spring Security (JWT filter)
  │                  ├── ADMIN endpoints
  │                  └── USER endpoints
  ▼
Spring Data JPA / Hibernate
  │
  ▼
MySQL 8 (etender_db)
  Tables: roles, users, tenders, bids, documents,
          contracts, notifications, feedback,
          contact_messages, about_content
```

---

## Key Technical Concepts

### 1. JWT Authentication Flow
1. User POSTs credentials to `/api/auth/login`
2. Spring Security authenticates via `DaoAuthenticationProvider`
3. `JwtUtils.generateToken()` creates a signed HS512 token (24h expiry)
4. Token returned to Angular; stored in `localStorage`
5. `JwtAuthFilter` (OncePerRequestFilter) validates every subsequent request
6. `SecurityContextHolder` set → method-level `@PreAuthorize` works

### 2. Role-Based Access Control
- **Spring Boot**: `@PreAuthorize("hasRole('ADMIN')")` on controller methods
- **Angular**: `adminGuard` / `userGuard` on routes; sidebar rendered conditionally
- **Database**: `roles` table → `users.role_id` FK

### 3. JPA Relationships
```
Role       1──────* User
User       1──────* Tender   (created_by)
User       1──────* Bid
User       1──────* Document (uploaded_by)
Tender     1──────* Bid
Tender     1──────* Document
Bid        1──────* Document
Tender     1──────1 Contract
Bid        *──────1 Contract (winning bid)
```

### 4. Angular Architecture Decisions
- **Standalone components** (Angular 18 style — no NgModule)
- **Lazy-loaded routes** via `loadComponent()` — improves initial load time
- **Functional interceptor** `jwtInterceptor` using `HttpInterceptorFn`
- **Functional guards** using `CanActivateFn`
- **Reactive Forms** with custom cross-field validators (password match)

---

## Likely Viva Questions & Answers

### Q1: Why did you choose JWT over session-based auth?
> JWT is **stateless** — no server-side session store needed. Scales horizontally.
> Token contains user identity and role, so every microservice/controller
> can verify it independently without hitting the database.

### Q2: How do you prevent a USER from accessing admin APIs?
> Two layers: Angular route guards reject navigation client-side.
> Spring Security's `@PreAuthorize("hasRole('ADMIN')")` rejects at the HTTP layer
> — even if someone bypasses Angular, the backend returns 403.

### Q3: What is `OncePerRequestFilter` in JwtAuthFilter?
> It ensures the filter runs **exactly once per request**, even with
> request dispatching chains (e.g. forward/include). It reads the
> `Authorization: Bearer <token>` header, validates the JWT, and
> sets the `SecurityContext` so subsequent `@PreAuthorize` checks work.

### Q4: Explain the bid lifecycle.
> PENDING → evaluated by Admin → APPROVED or REJECTED.
> User can WITHDRAW a PENDING bid before deadline.
> Only an APPROVED bid can be selected for Contract Allotment.

### Q5: How is a contract allotted?
> Admin selects a Tender + winning Bid → POST `/api/contracts`.
> System creates a Contract record, sets `award_date = today`,
> and updates the Tender status to `AWARDED`.

### Q6: What are DTOs and why use them?
> Data Transfer Objects decouple the API contract from internal entities.
> We don't expose JPA entity internals (passwords, lazy-load proxies).
> Separate Request DTOs carry `@Valid` annotations; Response DTOs shape output.

### Q7: How does document upload work?
> Angular sends `multipart/form-data` via `DocumentService.upload(FormData)`.
> Spring `DocumentController` receives `MultipartFile`, saves it to
> `./uploads/{timestamp_filename}`, and stores metadata in the `documents` table.

### Q8: How is password stored?
> BCrypt hashed via Spring's `BCryptPasswordEncoder` (work factor 10).
> Never stored in plain text. Verified with `passwordEncoder.matches()`.

### Q9: What validation is applied?
> Backend: `@NotBlank`, `@Email`, `@Size`, `@Min`, `@DecimalMin` via
> Jakarta Validation on Request DTOs; `@Valid` on controller params.
> Frontend: Angular Reactive Forms with `Validators.required`, `Validators.email`,
> `Validators.minLength`, custom cross-field password match validator.

### Q10: What is CORS and how did you handle it?
> Cross-Origin Resource Sharing. Angular (port 4200) calls Spring Boot (port 8080).
> `SecurityConfig.corsConfigurationSource()` allows origin `http://localhost:4200`,
> all HTTP methods, and credentials. Without this, the browser blocks the request.

### Q11: What design patterns are used?
> - **MVC** — Controller / Service / Repository layers
> - **DTO pattern** — separates transport from domain
> - **Repository pattern** — Spring Data JPA abstracts data access
> - **Guard/Interceptor** — cross-cutting concerns in Angular
> - **Builder pattern** — Lombok `@Builder` for entity/DTO construction

### Q12: How would you deploy this to production?
> - Build Angular: `ng build --configuration production` → serve via Nginx
> - Build Spring Boot: `mvn package` → run the JAR
> - Use RDS/Cloud MySQL for database
> - Store JWT secret in environment variable, not application.properties
> - Enable HTTPS, set CORS to production domain
> - Use Docker Compose to orchestrate all three services

---

## Demo Script (5-minute walkthrough)

1. **Home Page** — Show public landing page, stats, features
2. **Register** — Register new supplier account
3. **Admin Login** — Log in as admin@etender.com
4. **Admin Dashboard** — Show analytics cards
5. **Create Tender** — Fill form, set status OPEN
6. **User Login** — Log in as supplier@etender.com
7. **Browse Tenders** — Search/filter, click Submit Bid
8. **Submit Bid** — Enter amount + proposal
9. **Back to Admin** — Go to Bid Management, evaluate bid
10. **Contract Allotment** — Allot contract to winning bidder
11. **User Contracts** — Switch to user, show awarded contract
12. **Notifications** — Admin creates, user views
13. **Reports** — Show tender and bid reports

---

## Technology Justification

| Choice | Why |
|--------|-----|
| Angular 18 | Latest stable, standalone components, lazy loading, strong typing |
| Spring Boot 3 | Auto-configuration, embedded Tomcat, Spring Security integration |
| MySQL | Relational data with FK constraints, widely used in enterprise |
| JWT | Stateless auth, no session storage, role embedded in token |
| Bootstrap 5 | Responsive grid, pre-built components, mobile-friendly |
| Lombok | Eliminates Java boilerplate (getters/setters/constructors) |
| BCrypt | Industry-standard password hashing with adaptive cost factor |
