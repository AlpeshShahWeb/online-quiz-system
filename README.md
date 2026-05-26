# Online Quiz System (OLQ)

Enterprise-grade Online Examination Management System built with Node.js, Express, PostgreSQL, and Bootstrap 5.

## Features

- **Multi-role RBAC**: Super Admin, Institute Admin, Teacher, Student
- **Authentication**: JWT, refresh tokens, CAPTCHA, account lockout, password reset
- **Question Bank**: MCQ, Multiple Select, True/False, Fill Blanks, Match, Descriptive, Coding, Numerical
- **Exam Engine**: Timer, question navigator, tab-switch detection, copy/paste disable, auto-submit
- **Auto Evaluation**: MCQ, True/False, Multiple Select, Numerical with grading and ranking
- **Certificates**: PDF generation with QR verification
- **Reports & Analytics**: Dashboard charts, export to Excel/CSV/PDF
- **Notifications**: Email + in-app notifications
- **API**: REST APIs with Swagger documentation
- **PWA Support**: Service worker and manifest
- **Docker**: Production-ready containerization

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | PostgreSQL, Sequelize ORM |
| Auth | JWT, bcrypt, Express Session |
| Frontend | EJS, Bootstrap 5, Chart.js, DataTables, SweetAlert2 |
| Security | Helmet, Rate Limiter, Express Validator |

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm

### Installation

```bash
# Clone and enter project
cd online-quiz-system

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Create database
createdb online_quiz_db

# Run migrations and seed data
npm run db:migrate
npm run db:seed

# Start development server
npm run dev
```

Visit `http://localhost:3000`

### Docker

```bash
docker-compose up -d
docker-compose exec app npx sequelize-cli db:migrate
docker-compose exec app npx sequelize-cli db:seed:all
```

## Default Login Credentials

| Role | Username | Password |
|------|----------|----------|
| Super Admin | superadmin | Admin@123 |
| Institute Admin | instadmin | Admin@123 |
| Teacher | teacher1 | Admin@123 |
| Student | student1 | Admin@123 |

## Project Structure

```
online-quiz-system/
├── src/
│   ├── config/          # App, DB, JWT, Swagger config
│   ├── controllers/     # Request handlers (MVC)
│   ├── middleware/      # Auth, RBAC, validation, errors
│   ├── models/          # Sequelize models
│   ├── routes/          # Route definitions
│   ├── services/        # Business logic layer
│   ├── repositories/    # Data access layer
│   ├── validations/     # Express-validator rules
│   ├── helpers/         # JWT, grade, captcha helpers
│   ├── views/           # EJS templates
│   ├── public/          # Static assets (CSS, JS, PWA)
│   └── app.js           # Application entry point
├── database/
│   ├── migrations/      # PostgreSQL schema migrations
│   └── seeders/         # Seed data
├── uploads/             # File uploads
├── docs/                # Documentation
├── tests/               # Test files
├── Dockerfile
└── docker-compose.yml
```

## API Documentation

Swagger UI available at: `http://localhost:3000/api-docs`

### Key Endpoints

```
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh-token
GET    /api/v1/exams
POST   /api/v1/exams
GET    /api/v1/questions/banks
POST   /api/v1/questions/bulk-upload
GET    /api/v1/results/:id
POST   /api/v1/results/:id/publish
GET    /api/v1/notifications
```

## Production Deployment

See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for detailed production deployment guide.

## License

MIT
