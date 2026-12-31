# CivicPulse — Smart City Management System

A full-stack, production-grade **Smart City Management Platform** built with **React (Vite + Tailwind CSS)**, **Java 21 Spring Boot**, **Spring Security + JWT**, **Spring Data JPA / Hibernate**, and **MySQL 8.0**.

---

## Folder Structure

```text
smart-city-management/
├── backend/                     # Java 21 + Spring Boot 3.3.5 REST API
│   ├── src/main/java/com/smartcity/app/
│   │   ├── config/              # DataInitializer, OpenApiConfig
│   │   ├── controller/          # Auth, Citizen, Complaint, Department, Officer, Service, Announcement, Feedback, Analytics, File
│   │   ├── dto/                 # Java record request/response DTOs with Bean Validation
│   │   ├── entity/              # 8 JPA entities + domain enums
│   │   ├── exception/           # GlobalExceptionHandler & custom exceptions
│   │   ├── repository/          # Spring Data JPA repositories with JPQL analytics
│   │   ├── security/            # SecurityConfig, JWT service/filter, RBAC entry points
│   │   ├── service/             # Service interfaces & service/impl implementations
│   │   └── util/                # TrackingIdGenerator
│   ├── src/test/                # JUnit 5 + MockMvc integration tests (H2 MySQL mode)
│   ├── Dockerfile
│   └── pom.xml
├── frontend/                    # React 18 + Vite + Tailwind CSS + Recharts + Axios
│   ├── src/
│   │   ├── api/                 # Centralized Axios client & API service wrappers
│   │   ├── components/          # Reusable UI kit + collapsible DashboardLayout
│   │   ├── context/             # JWT AuthContext
│   │   ├── pages/               # Landing, Auth, Admin, Citizen, Officer, Shared pages
│   │   └── utils/               # Constants & formatters
│   ├── Dockerfile
│   └── nginx.conf
├── database/
│   ├── schema.sql               # MySQL 8.0 DDL (8 normalized tables)
│   └── seed.sql                 # Optional manual department seed reference
├── postman/
│   └── SmartCity_API.postman_collection.json
├── docker-compose.yml
└── .gitignore
```

---

## Default Seeded Accounts

On first startup against an empty database (`app.seed.enabled=true`), [`DataInitializer`](backend/src/main/java/com/smartcity/app/config/DataInitializer.java) seeds departments, officers, citizens, complaints (with history), service requests, announcements, and feedback using **BCrypt** password hashing:

| Role | Email | Password |
| :--- | :--- | :--- |
| **ADMIN** | `admin@smartcity.gov` | `Admin@123` |
| **DEPARTMENT_OFFICER** (Water) | `officer.water@smartcity.gov` | `Officer@123` |
| **DEPARTMENT_OFFICER** (Roads) | `officer.roads@smartcity.gov` | `Officer@123` |
| **DEPARTMENT_OFFICER** (Power) | `officer.power@smartcity.gov` | `Officer@123` |
| **DEPARTMENT_OFFICER** (Waste) | `officer.waste@smartcity.gov` | `Officer@123` |
| **CITIZEN** | `citizen@smartcity.gov` | `Citizen@123` |

---

## Local Setup & Run Commands

### 1. MySQL Database
Create the `smart_city_db` database in MySQL 8.0 before starting the backend, or import its schema manually:
```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database/schema.sql
```

### 2. Backend (Spring Boot)
Configure your local MySQL credentials via environment variables:
```powershell
cd smart-city-management\backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
$env:JWT_SECRET="YOUR_BASE64_ENCODED_256_BIT_SECRET"
mvn spring-boot:run
```
The backend connects to `localhost:3306/smart_city_db` and updates the schema with Hibernate (`ddl-auto=update`). Set all three environment variables before starting; use a randomly generated Base64 secret of at least 256 bits for `JWT_SECRET`.
API Base URL: `http://localhost:8080`
Swagger UI: `http://localhost:8080/swagger-ui.html`

Run unit & integration tests (uses in-memory H2 in MySQL compatibility mode):
```powershell
mvn test
```

### 3. Frontend (React + Vite)
```powershell
cd smart-city-management\frontend
npm install
npm run dev
```
Frontend URL: `http://localhost:5173` (proxies `/api` to `http://localhost:8080`).

### 4. Docker Deployment
Set `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, and `JWT_SECRET` in the environment before starting. Compose requires them and does not provide default credentials.
```powershell
cd smart-city-management
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080`
- MySQL 8.0: `localhost:3306`

---

## Core REST Endpoints

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Citizens**: `GET /api/citizens`, `GET /api/citizens/{id}`, `PUT /api/citizens/{id}`
- **Complaints**: `POST /api/complaints`, `GET /api/complaints`, `GET /api/complaints/my`, `GET /api/complaints/my/stats`, `GET /api/complaints/{id}`, `GET /api/complaints/track/{trackingId}`, `PUT /api/complaints/{id}/status`, `DELETE /api/complaints/{id}`
- **Departments**: `POST/GET /api/departments`, `PUT/DELETE /api/departments/{id}`
- **Officers**: `POST/GET /api/officers`, `PUT/DELETE /api/officers/{id}`
- **Service Requests**: `POST/GET /api/service-requests`, `PUT /api/service-requests/{id}/status`
- **Announcements**: `POST/GET /api/announcements`, `PUT/DELETE /api/announcements/{id}`
- **Feedback**: `POST/GET /api/feedback`
- **Analytics**: `GET /api/analytics/dashboard`, `GET /api/analytics/complaints`, `GET /api/analytics/departments`
- **File Uploads**: `POST /api/files/upload`, `GET /api/files/{filename}`
