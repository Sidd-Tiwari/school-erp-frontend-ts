# School ERP Frontend (React + TypeScript)

Production-oriented React frontend scaffold aligned to the Spring Boot backend in this conversation.

## What this frontend is aligned to

- Auth endpoints: `/api/auth/login`, `/api/auth/refresh`, `/api/auth/me`, `/api/auth/change-password`, `/api/auth/forgot-password`
- Roles: `ADMIN`, `FACULTY`, `STUDENT`
- Protected modules: students, faculty, attendance, fees, exams, timetable, notices, grievances, reports
- Response envelope: `ApiResponse<T>`
- Paged search: `PageResponse<T>` for `/api/students`

## Security choices

- Access token is held in memory only.
- Refresh token is stored in `sessionStorage` to allow browser refresh restore.
- On app boot the frontend exchanges the refresh token for a fresh access token.
- On 401 from protected APIs the client attempts one silent refresh and retries once.

> Best-practice note: if you later change the backend to issue HttpOnly secure cookies, that will be stronger than SPA-managed tokens.

## Scripts

```bash
npm install
npm run dev
npm run build
```

## Environment

Copy `.env.example` to `.env`.

```bash
VITE_API_BASE_URL=http://localhost:8080
```

## Backend credentials used during local testing

- Admin: `admin@school.local / Admin@123`
- Faculty: `faculty1@school.local / Faculty@123`
- Student: `student1@school.local / Student@123`

## Notes

- This project replaces the earlier mock in-memory database and fake token flow.
- Routes are guarded in the router and nav is filtered by backend roles.
- Forms are structured to match the backend DTO field names exactly.
