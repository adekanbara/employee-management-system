# Employee Management System (EMS)

A full-stack Employee Management System built with React, Spring Boot, and Oracle AI Database 26ai Free.

## Technology Stack

### Backend

- Java 21
- Spring Boot 4.2.1
- Spring Data JPA
- Spring Security
- JWT Authentication
- Maven
- Oracle JDBC

### Frontend

- React
- Vite
- JavaScript
- Axios
- Bootstrap 5
- Bootstrap Icons

### Database

- Oracle AI Database 26ai Free
- Oracle SQL\*Plus

## Features

### Employee Management

- Employee records management
- Department management
- Employee CRUD REST API
- JWT-based authentication

### Attendance Management

- Attendance dashboard
- Employee check-in and check-out
- GPS-based location validation
- QR Code attendance
- Work schedules and shifts
- Leave and permission requests
- Attendance correction requests
- Attendance audit logs
- Attendance reports and analytics

_Some attendance features are planned and will be implemented incrementally._

## Project Structure

employee-management-system/
|-- backend/
|-- frontend/
|-- database/
|-- docs/
|-- postman/
|-- .github/
|-- .gitignore
`-- README.md

## Database Setup

This project uses **Oracle AI Database 26ai Free** as its database.

### Prerequisites

- Oracle AI Database 26ai Free
- Oracle SQL\*Plus
- An Oracle database user with permission to create tables, indexes, and constraints

### Installation

1. Connect to your Oracle database using SQL\*Plus:

   ```bash
   sqlplus EMS_APP@localhost:1521/FREEPDB1
   ```

   Enter your database password when prompted.

2. Enable blank lines in SQL scripts:

   ```sql
   SET SQLBLANKLINES ON
   ```

3. Execute the SQL scripts from the project's `database/` directory in the following order:

   **Core tables**
   1. `00_core_01_create_departments.sql`
   2. `00_core_02_create_employees.sql`
   3. `00_core_03_create_ems_users.sql`

   **Attendance tables**
   4. `01_create_employee_user_map.sql` 
   5. `02_create_work_schedules.sql` 
   6. `03_create_employee_schedules.sql` 
   7. `04_create_attendance_records.sql` 
   8. `05_create_leave_types.sql` 
   9. `06_create_leave_requests.sql` 
   10. `07_create_holidays.sql` 
   11. `08_create_work_locations.sql` 
   12. `09_create_attendance_qr_tokens.sql` 
   13. `10_create_attendance_devices.sql` 
   14. `11_create_attendance_audit_logs.sql` 
   15. `12_create_attendance_correction_requests.sql` 
   16. `13_create_attendance_indexes.sql`

   **Sample data** 
   17. `seed_01_departments.sql` 
   18. `seed_02_employees.sql`

4. Execute each script using its full path:

   ```sql
   @C:\path\to\employee-management-system\database\filename.sql
   ```

### Important Notes

- Run the installation scripts only on a fresh database schema.
- Do not execute the table creation scripts again on an existing schema.
- Sample seed scripts can be executed repeatedly without inserting duplicate departments or employees with matching emails.
- The `LOCAL_ONLY_` SQL scripts are intended for local development and must not be uploaded to GitHub.
- Configure company work locations with valid coordinates before enabling GPS attendance.
- The installation scripts do not create an initial login account. Configure an administrator or HR account through a secure account initialization process.
- Never commit database passwords, JWT secrets, real employee information, or local database backups.

## Environment Configuration

Configure the required environment variables before starting the backend:

- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRATION` (optional; default: 28800000 milliseconds)

Do not commit actual secret values to GitHub.

## Development Tools

- IntelliJ IDEA
- Visual Studio Code
- Git and GitHub
- Postman
- Oracle SQL\*Plus
