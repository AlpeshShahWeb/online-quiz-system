# Database Schema Documentation

## Entity Relationship Overview

```
roles ──< users >── institutes
plans ──< institutes
users ──< students / teachers
institutes ──< classes, subjects, question_banks, exams
question_banks ──< questions ──< question_options
exams ──< exam_questions, exam_assignments, exam_attempts
exam_attempts ──< student_answers
exam_attempts ──< results ──< certificates
users ──< notifications, refresh_tokens
```

## Tables

| Table | Description |
|-------|-------------|
| roles | User roles with permissions (JSONB) |
| plans | Subscription plans for institutes |
| institutes | Multi-tenant institute records |
| users | Authentication and profile data |
| refresh_tokens | JWT refresh token storage |
| classes | Student class/section groupings |
| subjects | Academic subjects per institute |
| teachers | Teacher profile extension |
| students | Student profile extension |
| question_banks | Question collections |
| questions | All question types with metadata |
| question_options | MCQ/select option choices |
| exams | Exam configuration and settings |
| exam_questions | Exam-to-question mapping |
| exam_assignments | Exam assignments to students/classes |
| exam_attempts | Student exam attempt sessions |
| student_answers | Individual question responses |
| results | Computed exam results with analytics |
| certificates | Generated certificate records |
| notifications | In-app notification queue |
| activity_logs | Audit trail for user actions |
| settings | System and institute settings |

## Indexes

All foreign keys are indexed. Additional indexes on:
- users: email, username
- exams: status
- questions: question_type, difficulty
- results: exam_id, student_id
- certificates: verification_code

## Audit Columns

All tables include `created_at` and `updated_at` timestamps.
