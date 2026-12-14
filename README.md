# Scalino CRM — Full-Stack Lead Management System

A modern, responsive **Mini CRM (Customer Relationship Management) – Lead Management System** with a React + Redux Toolkit frontend and a Node.js + Express + MongoDB REST API backend.

## Architecture

- **Frontend (`src/`)**: React.js (Vite), Tailwind CSS, Redux Toolkit, React Router DOM, Axios (`src/services/axiosInstance.js`), Lucide React, React Toastify.
- **Backend (`server/`)**: Node.js, Express.js, MongoDB, Mongoose, JWT Authentication, bcryptjs, express-validator, CORS.

## Running Frontend & Backend Simultaneously

### 1. Start the Backend (`http://localhost:3000`)

Make sure MongoDB is running locally (`mongodb://localhost:27017`) or configure `MONGO_URI` in `server/.env`.

```bash
cd server
npm install
npm run dev
```

### 2. Start the Frontend (`http://localhost:5173`)

In a separate terminal at the project root:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, register an account via the **Create Account** tab (or `/register`), and start managing leads persisted in MongoDB.
