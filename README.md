# College Management System — Enhanced Classroom Starter

## Features
- Student CRUD: add, list, edit, delete
- Phone number and department fields
- Course filter and free-text search
- Dashboard: total students, distinct courses, distinct departments, student counts per course
- Commented code, server-side validation, parameterized SQL queries, duplicate-email handling

## Requirements
Install Node.js LTS and XAMPP (or another compatible MySQL/MariaDB server). VS Code is recommended.

## Run it
1. Extract the ZIP.
2. Start **MySQL** in XAMPP. Apache is not needed for this Node.js server.
3. Open `http://localhost/phpmyadmin`, go to SQL, and run all of `database/schema.sql`.
4. Copy `.env.example` to `.env`; edit database credentials if needed.
5. Open a terminal in the project directory and run:

   ```bash
   npm install
   npm start
   ```

6. Visit `http://localhost:3000`.

## API endpoints
- `GET /api/students` — list students
- `GET /api/students?course=MCA` — filter by course
- `GET /api/students/:id` — get one student
- `POST /api/students` — create
- `PUT /api/students/:id` — update
- `DELETE /api/students/:id` — delete
- `GET /api/dashboard` — dashboard totals and course counts

Example JSON for POST:
```json
{
  "full_name": "Riya Patel",
  "email": "riya@example.com",
  "phone": "+91 9876543210",
  "course": "MCA",
  "department": "Computer Applications",
  "semester": 1
}
```

## If you have the old starter database
The schema creates new columns only when it creates a new table. If your old `students` table already exists, back it up and run:

```sql
USE college_management;
ALTER TABLE students
  ADD COLUMN phone VARCHAR(25) NOT NULL DEFAULT '',
  ADD COLUMN department VARCHAR(100) NOT NULL DEFAULT 'Computer Applications';
```

If a column already exists, skip its `ADD COLUMN` line. For the simplest clean start, use a fresh practice database.

## Suggested classroom walkthrough
1. HTML fields and CSS layout
2. JavaScript `fetch()` and event handlers
3. Express endpoints and HTTP methods
4. SQL schema, constraints, and parameterized queries
5. Course filtering via query string
6. Dashboard aggregation with `COUNT`, `COUNT(DISTINCT ...)`, and `GROUP BY`
7. Test endpoints with Postman; commit work using Git branches and pull requests

## Security note
This is an educational starter, not a production-ready college system. It has no authentication, authorization, audit logging, rate limiting, CSRF protection, or production hardening. Use fictional records only. Add role-based access controls, secure authentication, security headers, tests, backups, and logging before production use.
