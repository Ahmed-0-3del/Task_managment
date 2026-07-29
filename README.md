# 🚀 Task Management System

A modern Full Stack Task Management System that helps teams manage projects, assign tasks, and track progress efficiently.

This project was built as a Full Stack assignment using **Next.js**, **Node.js**, **Express.js**, and **MySQL (Prisma ORM)**.

---

# 📸 Preview

> Add screenshots here later.

- Login Page
- Dashboard
- Projects
- Tasks
- Kanban Board

---

# ✨ Features

## Authentication

- User Registration
- User Login
- JWT Authentication
- Protected Routes
- Get Current User

---

## Project Management

- Create Project
- Update Project
- Delete Project
- View All Projects
- View Single Project
- Add Members
- Remove Members

---

## Task Management

- Create Task
- Update Task
- Delete Task
- View Tasks
- View Single Task
- Filter Tasks
- Assign Tasks
- Task Priority
- Task Status
- Due Date

---

## Dashboard

- Statistics Cards
- Recent Projects
- Recent Tasks
- Responsive Sidebar
- Responsive Layout
- Dark Mode

---

# 🛠 Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn UI
- Lucide React

---

## Backend

- Node.js
- Express.js
- Prisma ORM
- JWT
- bcrypt
- Joi Validation

---

## Database

- MySQL

---

# 📁 Project Structure

```
Task/
│
├── Backend
│   ├── DB
│   ├── src
│   │   ├── middleware
│   │   ├── modules
│   │   │   ├── auth
│   │   │   ├── projects
│   │   │   └── task
│   │   ├── validation
│   │   └── utils
│   │
│   ├── package.json
│   └── app.js
│
└── frontend
    ├── src
    ├── public
    ├── package.json
    └── ...
```

---

# ⚙️ Backend Installation

```bash
cd Backend
```

Install packages

```bash
npm install
```

Create `.env`

```env
DATABASE_URL="mysql://root:@localhost:3306/task_management"

JWT_SECRET=YourSecretKey

PORT=5000
```

Run

```bash
npm run dev
```

---

# ⚙️ Frontend Installation

```bash
cd frontend
```

Install

```bash
npm install
```

Run

```bash
npm run dev
```

---

# 🔑 API Endpoints

## Authentication

| Method | Endpoint |
|----------|----------------|
| POST | /api/v1/auth/register |
| POST | /api/v1/auth/login |
| GET | /api/v1/auth/me |

---

## Projects

| Method | Endpoint |
|----------|----------------|
| POST | /api/v1/projects |
| GET | /api/v1/projects |
| GET | /api/v1/projects/:id |
| PUT | /api/v1/projects/:id |
| DELETE | /api/v1/projects/:id |
| POST | /api/v1/projects/:id/members |
| DELETE | /api/v1/projects/:id/members/:userId |

---

## Tasks

| Method | Endpoint |
|----------|----------------|
| POST | /api/v1/tasks |
| GET | /api/v1/tasks |
| GET | /api/v1/tasks/:id |
| PUT | /api/v1/tasks/:id |
| DELETE | /api/v1/tasks/:id |

---

# 🔒 Authentication

Protected routes require JWT token.

Example

```
token: YOUR_JWT_TOKEN
```

---

# 🧪 Validation

The project uses **Joi** validation for:

- Register
- Login
- Create Project
- Update Project
- Create Task
- Update Task
- Task Filtering

---

# 📌 Future Improvements

- Notifications
- Email Verification
- Password Reset
- File Attachments
- Activity Logs
- Comments
- Team Invitations
- Search
- Pagination
- Real-time Updates (Socket.io)
- Docker Support
- Deployment

---

# 👨‍💻 Author

Ahmed Adel

GitHub

https://github.com/Ahmed-0-3del

LinkedIn

https://www.linkedin.com/in/ahmed-adel-77350724a/

---

# ⭐ If you like this project

Give it a ⭐ on GitHub.
