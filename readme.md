#Todo App (Backend)

      A Todo Application Backend API built with Node.js, Express, and MongoDB, featuring automated email reminders using Node-Cron.
      This project provides a RESTful API for managing todos, user authentication, and background jobs that send email reminders when tasks are due.

           ## 🚀 Features

      - 🔑 User authentication

- 📝 Create, read, update, and delete (CRUD) tasks
- ✅ Mark tasks as complete or incomplete
- 📅 Add due dates to tasks
- 📧 Automated email reminders with Node-Cron
- 🔒 Secure password hashing with bcrypt
- ⚡ JWT-based authentication & route protection

## 🛠️ Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JWT (JSON Web Tokens), bcrypt, crypto
- **Scheduler:** Node-Cron
- **Email Service:** Nodemailer (Mailtrap for development)
- **Other Tools:** dotenv, express-async-handler, validator

## 📂 Project Structure

todo-app-backend/
│── config/ # Database and environment setup
│── controllers/ # Business logic for tasks & authenticated users
│── models/ # Mongoose models (User, Todo)
│── routes/ # API routes (auth, tasks, users, protected)
│── middlewares/ # API features, error handling
│── utils/ # Cron jobs, email service, AppError
│── server.js # Entry point
│── package.json # Dependencies & Scripts
│── .env # Environment variables
│── README.md # Documentation

      📂 Project Structure
      todo-app-backend/
      │── config/           # Database and environment setup
      │── controllers/      # Business logic for tasks & users
      │── models/           # Mongoose models (User, Todo)
      │── routes/           # API routes (auth, tasks,users,Protected)
      │── middlewares/      # API features, error handling
      │── utils/            # Cron jobs, email service,appError
      │── server.js         # Entry point
      │── package.json         # Dependencies & Scripts
      │── .env      # environment variables
      │── README.md         # Documentation


      ⚡ Getting Started
      1. Clone the repo
      git clone https://github.com/Jamesab07/todo-api.git


      2. Install dependencies
      npm install

      3. Setup environment variables

      Create a .env file using .env.example as a guide. Example:

      PORT=7010
      DATABASE_URI=your_mongo_connection_string
      JWT_SECRET=your_secret_key
      EMAIL_USERNAME=your_email@example.com
      EMAIL_PASSWORD=your_email_password_or_app_password

      4. Run the app
      npm starp


      The server will start on http://localhost:7010.

      📡 API Endpoints
      Auth Routes

      POST /todo/v1/auth/register → Register user

      POST /todo/v1/auth/login → Login user

      Todo Routes (Protected)

      GET /todo/v1/task → Get all tasks

      POST /todo/v1/task → Create a task

      PATCH /todo/v1/task/:id → Update a task

      DELETE /todo/v1/task/:id → Delete a task

      ⏰ Email Reminders with Cron Jobs

      Background jobs run with Node-Cron.

      At scheduled intervals, the system checks for task with upcoming deadlines.

      When a due task is found, an automated email reminder is sent to the user's registered email.

      📜 License
     This project is licensed under the MIT License.

```

```
