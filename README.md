# E-Tender Platform

A secure, professional full-stack web application that automates the tendering process.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Angular 18, TypeScript, Bootstrap 5 |
| Backend | Java 17, Spring Boot 3.x, Spring Security |
| Database | MySQL 8.x |
| Auth | JWT (JSON Web Tokens) |

---

## Prerequisites

- Node.js 18+ and npm
- Angular CLI 18: `npm install -g @angular/cli`
- Java 17+
- Maven 3.8+
- MySQL 8.0+

---

## Database Setup

```sql
CREATE DATABASE etender_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'etender_user'@'localhost' IDENTIFIED BY 'etender@123';
GRANT ALL PRIVILEGES ON etender_db.* TO 'etender_user'@'localhost';
FLUSH PRIVILEGES;
```

Then run the schema from `docs/schema.sql` to initialize tables and seed data.

---

## Backend Setup (Spring Boot)

1. Navigate to backend:
   ```bash
   cd backend
   ```

2. Configure DB in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/etender_db
   spring.datasource.username=etender_user
   spring.datasource.password=etender@123
   ```

3. Build and run:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

Backend starts at: `http://localhost:8080`

---

## Frontend Setup (Angular)

1. Navigate to frontend:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start dev server:
   ```bash
   ng serve
   ```

Frontend starts at: `http://localhost:4200`

---

## Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@etender.com | Admin@123 |
| User | supplier@etender.com | User@123 |

---

## API Base URL

All APIs are prefixed with: `http://localhost:8080/api`

| Module | Endpoint |
|--------|----------|
| Auth | `/api/auth/**` |
| Users | `/api/users/**` |
| Tenders | `/api/tenders/**` |
| Bids | `/api/bids/**` |
| Documents | `/api/documents/**` |
| Contracts | `/api/contracts/**` |
| Notifications | `/api/notifications/**` |
| Reports | `/api/reports/**` |
| Feedback | `/api/feedback/**` |
| Contact | `/api/contact/**` |
| About | `/api/about/**` |

---

## Project Structure

```
etender-platform/
├── frontend/               # Angular 18 app
│   └── src/app/
│       ├── components/     # Reusable UI components
│       ├── pages/          # Route-level pages
│       ├── services/       # HTTP API services
│       ├── models/         # TypeScript interfaces
│       ├── guards/         # Route guards
│       └── interceptors/   # JWT interceptor
├── backend/                # Spring Boot app
│   └── src/main/java/com/etender/
│       ├── controller/     # REST controllers
│       ├── service/        # Business logic interfaces
│       ├── service/impl/   # Service implementations
│       ├── repository/     # JPA repositories
│       ├── entity/         # JPA entities
│       ├── dto/            # Request/Response DTOs
│       ├── config/         # App configuration
│       ├── security/jwt/   # JWT utility & filter
│       └── exception/      # Global exception handling
└── docs/
    └── schema.sql          # MySQL schema + seed data
```

---

## Features Implemented

- ✅ JWT Authentication (Login / Register)
- ✅ Role-based Access Control (ADMIN / USER)
- ✅ Tender CRUD (Create, Read, Update, Delete)
- ✅ Bid Submission, Modification, Withdrawal
- ✅ Document Upload & Verification
- ✅ Contract Allotment & Download
- ✅ Notification System
- ✅ Report Generation
- ✅ Feedback & Ratings
- ✅ Contact Us / About Us
- ✅ Admin Dashboard Analytics
- ✅ User Dashboard Summary
- ✅ Angular Route Guards
- ✅ JWT HTTP Interceptor
- ✅ Reactive Forms with Validation
- ✅ Responsive UI with Bootstrap 5
