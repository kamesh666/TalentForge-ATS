# ⚡ TalentForge — Applicant Tracking System

A full-stack ATS built with **Spring Boot** (backend) + **React** (frontend).

---

## 🏗️ Tech Stack

| Layer    | Technology                                   |
|----------|----------------------------------------------|
| Backend  | Java 17, Spring Boot 3.2, Spring Security, JWT |
| Database | MySQL 8                                      |
| Frontend | React 18, React Router v6, Axios             |
| Auth     | JWT (stateless)                              |

---

## 📁 Project Structure

```
talentforge/
├── backend/          ← Spring Boot project
│   └── src/main/java/com/ats/talentforge/
│       ├── controller/
│       ├── service/
│       ├── repository/
│       ├── entity/
│       ├── dto/
│       ├── security/
│       ├── config/
│       ├── exception/
│       └── enums/
└── frontend/         ← React project
    └── src/
        ├── pages/
        ├── components/
        ├── services/
        └── store/
```

---

## ⚙️ Backend Setup

### 1. Prerequisites
- Java 17+
- Maven 3.8+
- MySQL 8.0+

### 2. Database
```sql
CREATE DATABASE talentforge_db;
```

### 3. Configure `application.properties`
```properties
# backend/src/main/resources/application.properties
spring.datasource.url=jdbc:mysql://localhost:3306/talentforge_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

### 4. Run
```bash
cd backend
mvn spring-boot:run
```
Backend starts at **http://localhost:8080**

---

## 🎨 Frontend Setup

### 1. Prerequisites
- Node.js 18+
- npm 9+

### 2. Install & Run
```bash
cd frontend
npm install
npm start
```
Frontend starts at **http://localhost:3000**

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint              | Description       | Access  |
|--------|-----------------------|-------------------|---------|
| POST   | /api/auth/register    | Register user     | Public  |
| POST   | /api/auth/login       | Login             | Public  |

### Jobs
| Method | Endpoint              | Description            | Access          |
|--------|-----------------------|------------------------|-----------------|
| GET    | /api/jobs             | List all active jobs   | Public          |
| GET    | /api/jobs?keyword=X   | Search jobs            | Public          |
| GET    | /api/jobs/{id}        | Get job details        | Public          |
| POST   | /api/jobs             | Create job             | RECRUITER/ADMIN |
| PUT    | /api/jobs/{id}        | Update job             | RECRUITER/ADMIN |
| DELETE | /api/jobs/{id}        | Deactivate job         | RECRUITER/ADMIN |
| GET    | /api/jobs/my-jobs     | Get recruiter's jobs   | RECRUITER/ADMIN |

### Applications
| Method | Endpoint                        | Description              | Access          |
|--------|---------------------------------|--------------------------|-----------------|
| POST   | /api/applications/jobs/{jobId}  | Apply for job            | CANDIDATE       |
| GET    | /api/applications/my            | My applications          | CANDIDATE       |
| GET    | /api/applications/jobs/{jobId}  | Job's applications       | RECRUITER/ADMIN |
| PATCH  | /api/applications/{id}/status   | Update app status        | RECRUITER/ADMIN |
| DELETE | /api/applications/{id}          | Withdraw application     | CANDIDATE       |

---

## 👤 Roles & Features

### CANDIDATE
- Browse & search all active jobs
- Apply with a cover letter
- Track application status (APPLIED → REVIEWING → SHORTLISTED/REJECTED/SELECTED)
- Withdraw pending applications
- Dashboard with application stats

### RECRUITER
- Post, edit, deactivate job listings
- View all applicants per job
- Update application statuses with one click
- Dashboard with posting metrics

---

## 🗃️ Database Schema

```
users          → id, name, email, password, role, created_at
jobs           → id, title, description, location, salary, skills, job_type, active, recruiter_id, created_at
applications   → id, candidate_id, job_id, status, cover_letter, resume_url, applied_at
```

---

## 🔐 JWT Auth Flow

1. User registers → credentials stored with BCrypt hash
2. User logs in → server returns JWT token
3. Frontend stores token in `localStorage`
4. Every API request sends `Authorization: Bearer <token>`
5. Spring Security filter validates token on each request

---

## 🚀 Build for Production

### Backend
```bash
cd backend
mvn clean package -DskipTests
java -jar target/talentforge-0.0.1-SNAPSHOT.jar
```

### Frontend
```bash
cd frontend
npm run build
# Serve the build/ folder with nginx or any static server
```
