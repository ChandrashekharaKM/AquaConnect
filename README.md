# 💧 AquaConnect

> **A smart water tanker booking platform** connecting residents with water tanker operators — enabling real-time bookings, scheduling, and delivery tracking.

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-339933?style=flat&logo=node.js)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v19-61DAFB?style=flat&logo=react)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Prisma%20ORM-4169E1?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Database Schema](#-database-schema)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [User Roles](#-user-roles)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌊 Overview

AquaConnect is a full-stack web application designed to solve the urban water scarcity problem by creating a seamless marketplace between **water tanker operators** and **residents** who need water delivery. The platform provides role-based dashboards for residents, operators, and administrators.

---

## ✨ Features

### 👤 Residents
- Register and log in securely with JWT authentication
- Browse and book available water tankers in their area
- Track booking status in real-time (Pending → Accepted → En Route → Delivered)
- Rate and review completed deliveries
- File complaints for issues like late delivery or short supply
- View full booking history

### 🚛 Operators
- Register tankers with vehicle number, capacity, pricing, and service area
- Manage tanker availability (toggle on/off)
- Accept or decline incoming booking requests
- Update delivery status as the job progresses
- View all bookings associated with their tankers

### 🛡️ Admins
- View and manage all users (residents and operators)
- Oversee all platform bookings
- Monitor complaints and resolve disputes
- Platform-wide analytics and oversight

---

## 🛠 Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| **Frontend** | React 19, React Router v7, Tailwind CSS v4, Vite 8 |
| **Backend**  | Node.js, Express 5                              |
| **Database** | PostgreSQL via Prisma ORM                       |
| **Auth**     | JSON Web Tokens (JWT) + bcryptjs                |
| **Dev Tools**| Vite, Oxlint, Prisma CLI                        |

---

## 📁 Project Structure

```
AquaConnect/
├── backend/                    # Node.js + Express REST API
│   ├── prisma/
│   │   └── schema.prisma       # Database schema (Prisma)
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   │   ├── authController.js
│   │   │   ├── bookingController.js
│   │   │   ├── tankerController.js
│   │   │   └── userController.js
│   │   ├── middleware/         # Auth & error handling middleware
│   │   ├── routes/             # API route definitions
│   │   │   ├── authRoutes.js
│   │   │   ├── bookingRoutes.js
│   │   │   ├── tankerRoutes.js
│   │   │   └── userRoutes.js
│   │   └── prisma.js           # Prisma client instance
│   ├── index.js                # Express app entry point
│   ├── prisma.config.ts        # Prisma configuration
│   └── package.json
│
├── frontend/                   # React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.jsx
│   │   ├── context/            # React context providers
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ResidentDashboard.jsx
│   │   │   ├── OperatorDashboard.jsx
│   │   │   └── AdminDashboard.jsx
│   │   ├── App.jsx             # Root component & routing
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🗄️ Database Schema

The database is powered by **PostgreSQL** with **Prisma ORM**.

```
User ─────────────── Tanker
  │                    │
  │ (RESIDENT)         │ (OPERATOR)
  │                    │
  └──── Booking ───────┘
           │
     ┌─────┴─────┐
   Rating    Complaint
```

### Models

| Model       | Description                                        |
|-------------|----------------------------------------------------|
| `User`      | Residents, operators, and admins                   |
| `Tanker`    | Water tankers registered by operators              |
| `Booking`   | A delivery request from resident to tanker         |
| `Rating`    | Post-delivery review (1–5 stars) by resident       |
| `Complaint` | Issue report (SHORT_SUPPLY, LATE, NO_SHOW, OTHER)  |

### Enums

- **Role**: `RESIDENT` | `OPERATOR` | `ADMIN`
- **BookingStatus**: `PENDING` | `ACCEPTED` | `ENROUTE` | `DELIVERED` | `CANCELLED`
- **PaymentStatus**: `PENDING` | `PAID` | `FAILED`
- **IssueType**: `SHORT_SUPPLY` | `LATE` | `NO_SHOW` | `OTHER`

---

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [PostgreSQL](https://www.postgresql.org/) (or a Prisma Postgres instance)
- [npm](https://www.npmjs.com/) v9+

### 1. Clone the repository

```bash
git clone https://github.com/ChandrashekharaKM/AquaConnect.git
cd AquaConnect
```

### 2. Setup the Backend

```bash
cd backend
npm install
```

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Run database migrations:

```bash
npx prisma migrate dev --name init
npx prisma generate
```

Start the backend server:

```bash
node index.js
```

The API will be available at `http://localhost:5000`.

### 3. Setup the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at `http://localhost:5173`.

---

## 🔐 Environment Variables

Create a `.env` file inside the `backend/` directory based on the template below:

```env
# Database connection string (Prisma format)
DATABASE_URL="prisma+postgres://localhost:PORT/?api_key=YOUR_API_KEY"

# JWT secret key for signing tokens
JWT_SECRET="your_super_secret_jwt_key"

# Server port (optional, defaults to 5000)
PORT=5000
```

> ⚠️ **Never commit your `.env` file.** It is listed in `.gitignore`.

---

## 📡 API Endpoints

Base URL: `http://localhost:5000/api`

### Auth
| Method | Endpoint             | Description              | Auth Required |
|--------|----------------------|--------------------------|---------------|
| `POST` | `/auth/register`     | Register a new user      | No            |
| `POST` | `/auth/login`        | Login and receive JWT    | No            |

### Users
| Method | Endpoint             | Description              | Auth Required |
|--------|----------------------|--------------------------|---------------|
| `GET`  | `/users/me`          | Get current user profile | Yes           |
| `PUT`  | `/users/me`          | Update profile           | Yes           |

### Tankers
| Method   | Endpoint             | Description                   | Auth Required     |
|----------|----------------------|-------------------------------|-------------------|
| `GET`    | `/tankers`           | List all available tankers    | No                |
| `POST`   | `/tankers`           | Register a new tanker         | Yes (OPERATOR)    |
| `PUT`    | `/tankers/:id`       | Update tanker details         | Yes (OPERATOR)    |
| `DELETE` | `/tankers/:id`       | Remove a tanker               | Yes (OPERATOR)    |

### Bookings
| Method | Endpoint               | Description                    | Auth Required     |
|--------|------------------------|--------------------------------|-------------------|
| `POST` | `/bookings`            | Create a new booking           | Yes (RESIDENT)    |
| `GET`  | `/bookings/my`         | Get all my bookings            | Yes               |
| `PUT`  | `/bookings/:id/status` | Update booking status          | Yes (OPERATOR)    |

---

## 👥 User Roles

| Role       | Capabilities                                                     |
|------------|------------------------------------------------------------------|
| `RESIDENT` | Book tankers, track deliveries, rate & complain                  |
| `OPERATOR` | Manage tankers, accept/update bookings                           |
| `ADMIN`    | Full platform access — users, bookings, complaints               |

---

## 🤝 Contributing

Contributions are welcome! To get started:

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 📄 License

This project is licensed under the **ISC License**. See [LICENSE](LICENSE) for details.

---

<p align="center">Made with 💧 by <a href="https://github.com/ChandrashekharaKM">ChandrashekharaKM</a></p>
