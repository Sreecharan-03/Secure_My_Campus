# 🛡️ Secure My Campus

[![Live Demo](https://img.shields.io/badge/Live_Demo-securemycampus.vercel.app-brightgreen?style=for-the-badge&logo=vercel)](https://securemycampus.vercel.app)
[![Node.js](https://img.shields.io/badge/Node.js-v18+-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.0+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.style=for-the-badge)](LICENSE)

> **Secure My Campus** is a comprehensive, modern web platform designed to streamline campus grievance reporting, incident management, and communication between students and faculty administration.

🌐 **Live Website:** [securemycampus.vercel.app](https://securemycampus.vercel.app)

---

## 🚀 Features

- **🔐 Robust Authentication & Security**
  - Email verification via **SendGrid SMTP**.
  - Single Sign-On (SSO) with **Google OAuth 2.0**.
  - Secure JWT authentication with HTTP-only cookies and state management.

- **📋 Student Grievance & Incident Reporting**
  - Submit detailed complaints/reports categorized by department (Academic, Facilities, Safety, IT, Hostel, etc.).
  - Anonymous or attributed reporting options.
  - Media/attachment upload support for evidentiary support.

- **👨‍🏫 Faculty & Admin Dashboard**
  - Centralized portal for faculty and administrators to monitor, filter, and review incoming complaints.
  - Update grievance status (`Pending`, `In Progress`, `Resolved`, `Rejected`).
  - Assign priorities and log administrative actions.

- **📊 Real-time Stats & Analytics**
  - Track total complaints submitted, resolution rates, and category distribution across campus.

- **👤 User Profile & Support Portal**
  - Customizable user profile management.
  - Dedicated helpdesk and support ticket system for technical issues.

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Custom CSS, Tailwind CSS design system, Glassmorphism UI
- **Icons:** React Icons & Lucide Icons
- **Deployment:** Vercel

### Backend
- **Runtime:** Node.js & Express.js
- **Database:** MongoDB Atlas (via Mongoose ORM)
- **Authentication:** JSON Web Tokens (JWT) & Google OAuth 2.0
- **Email Service:** SendGrid SMTP / API
- **Deployment:** Render / Vercel Serverless

---

## 📂 Project Structure

```text
securemycampus-main/
├── backend/
│   ├── config/             # Database connection & third-party configs
│   ├── controllers/        # Request handlers (Auth, Complaints, Stats)
│   ├── middleware/         # Auth verification & error handling
│   ├── models/             # Mongoose schemas (User, Complaint, Support)
│   ├── routes/             # API routes
│   ├── utils/              # Email services & helpers
│   ├── .env.example        # Example environment file
│   └── index.js            # Express app entry point
│
├── frontend/
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── assets/         # Images & logos
│   │   ├── components/     # Navbar, Footer, Cards, Modals
│   │   ├── pages/          # Home, Complaints, Profile, Dashboard, Auth
│   │   ├── App.jsx         # Main router & app layout
│   │   └── main.jsx        # App entry point
│   └── vite.config.js      # Vite configuration
│
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file inside the `backend/` directory with the following configuration:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/securemycampus?retryWrites=true&w=majority
JWT_SECRET=your_jwt_secret_key

# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# SendGrid SMTP Configuration
SENDGRID_SMTP_HOST=smtp.sendgrid.net
SENDGRID_SMTP_PORT=587
SENDGRID_SMTP_USERNAME=apikey
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@yourdomain.com
FROM_NAME="Secure My Campus"
```

---

## 📦 Getting Started

### Prerequisites
- Node.js (`v18.x` or higher)
- npm or yarn
- MongoDB Database (Local or MongoDB Atlas cluster)

### 1. Clone the Repository
```bash
git clone https://github.com/Sreecharan-03/Secure_My_Campus.git
cd Secure_My_Campus
```

### 2. Backend Setup
```bash
cd backend
npm install
# Copy and update your environment variables
cp .env.example .env
# Start development server
npm run dev # or node index.js
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
# Start Vite development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser to view the application.

---

## 🔌 API Endpoints Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user & send verification email |
| `POST` | `/api/auth/login` | User login & JWT issuance |
| `POST` | `/api/auth/google` | Google SSO Authentication |
| `GET`  | `/api/auth/verify-email` | Verify user email token |
| `GET`  | `/api/complaints` | Fetch complaints list |
| `POST` | `/api/complaints` | Submit a new complaint |
| `PUT`  | `/api/complaints/:id` | Update complaint status (Faculty/Admin) |
| `GET`  | `/api/stats` | Retrieve platform statistics |

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contact & Author

Developed by **[Sreecharan](https://github.com/Sreecharan-03)**  
🌐 **Live Website:** [securemycampus.vercel.app](https://securemycampus.vercel.app)