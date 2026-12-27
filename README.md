# 🏥 CarePlus – Hospital Management System

A full-stack Hospital Management System built using the **MERN Stack (MongoDB, Express.js, React.js, and Node.js)**. CarePlus is designed to simplify hospital operations by providing a centralized platform for managing patients, doctors, appointments, consultations, and notifications.

The application includes role-based access for Administrators, Doctors, Receptionists, and Patients, ensuring that each user can access the features relevant to their responsibilities.

---

## 📌 Table of Contents

1. [Project Overview](#-project-overview)
2. [Objectives](#-objectives)
3. [Key Features](#-key-features)
4. [User Roles and Permissions](#-user-roles-and-permissions)
5. [Technology Stack](#-technology-stack)
6. [Project Architecture](#-project-architecture)
7. [Project Structure](#-project-structure)
8. [Database Design](#-database-design)
9. [Installation and Setup](#-installation-and-setup)
10. [Environment Configuration](#-environment-configuration)
11. [Running the Application](#-running-the-application)
12. [API Endpoints](#-api-endpoints)
13. [Authentication and Security](#-authentication-and-security)
14. [Application Screenshots](#-application-screenshots)
15. [Future Enhancements](#-future-enhancements)
16. [Learning Outcomes](#-learning-outcomes)
17. [Author](#-author)

---

## 📖 Project Overview

CarePlus is a web-based Hospital Management System developed to make hospital administration and daily healthcare operations easier.

Traditional hospital management often involves maintaining patient information, doctor details, and appointment schedules manually. This application provides a digital solution where these activities can be managed through a single platform.

The system allows administrators and receptionists to manage patient information, maintain doctor records, and schedule appointments. Doctors can access appointment information, while patients can view their personal dashboard and appointment-related details.

The application also includes a consultation management interface, PDF report generation, and an in-app notification system.

---

## 🎯 Objectives

- Develop a centralized hospital management application.
- Simplify patient and doctor record management.
- Provide an organized appointment booking system.
- Implement secure user authentication.
- Apply role-based access control.
- Improve communication through notifications.
- Generate downloadable consultation reports.
- Build a responsive and user-friendly interface.

---

## ✨ Key Features

### 1. User Authentication
- User registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based navigation and access.
- Protected application routes.

### 2. Admin Dashboard
- View hospital statistics.
- Manage patient records.
- Add, update, and delete doctor records.
- Manage appointments.
- Access consultation management.
- Link doctor and patient accounts.

### 3. Patient Management
- Register and maintain patient records.
- Store patient details such as name, age, gender, phone, email, address, and disease information.
- Search and manage patient information.
- Link patient records with patient login accounts.
- Restrict patients to their own medical records.

### 4. Doctor Management
- Add and maintain doctor profiles.
- Store specialization and qualification details.
- Manage experience and consultation fees.
- Maintain available working days.
- Link doctor profiles with doctor login accounts.
- View the doctor directory.

### 5. Appointment Management
- Book appointments for patients.
- Select doctors and appointment dates.
- Maintain appointment time and reason.
- View and update appointment status.
- Support booked, completed, and cancelled appointments.
- Validate appointment details and scheduling conflicts.
- Reschedule or cancel appointments.

### 6. Consultation Management
- Select a patient for consultation.
- View patient information.
- Select a doctor.
- Enter symptoms and consultation details.
- Select appointment date and time.
- Display a consultation booking summary.
- Generate and download consultation reports in PDF format.

### 7. Notification Management
- Receive appointment booking notifications.
- Receive appointment rescheduling notifications.
- Receive cancellation notifications.
- Receive appointment completion notifications.
- View unread notification count.
- Mark individual notifications as read.
- Mark all notifications as read.
- Delete notifications.

### 8. Patient Dashboard
- View personal patient information.
- Access doctor information.
- View appointment-related information.
- Access only the patient's linked medical record.

### 9. User Interface
- Clean CarePlus dashboard design.
- Sidebar-based navigation.
- Responsive page layouts.
- Search and filtering functionality.
- Interactive forms and action buttons.
- Consistent styling across application modules.

---

## 👥 User Roles and Permissions

The application supports four user roles.

| Role | Responsibilities |
|---|---|
| Admin | Manage patients, doctors, appointments, and consultations. |
| Doctor | Access doctor-related information and appointments. |
| Receptionist | Manage patient records, doctor information, and appointments. |
| Patient | Access personal dashboard, doctor directory, and appointment information. |

### Admin
- Access the main hospital dashboard.
- Manage patients and doctors.
- Manage appointments.
- Access consultation functionality.
- Link patient and doctor accounts.

### Doctor
- Access the doctor dashboard.
- View doctor directory information.
- Access appointment information.

### Receptionist
- Access the hospital dashboard.
- Register and manage patient information.
- View and manage doctor information.
- Book and manage appointments.

### Patient
- Access the personal patient dashboard.
- View personal information.
- Browse doctors.
- Access appointment information.

---

## 💻 Technology Stack

### Frontend
- **React.js** – Building reusable user interface components.
- **JavaScript** – Application logic and functionality.
- **HTML5** – Page structure.
- **CSS3** – Styling and responsive layouts.
- **Axios** – Communication with backend APIs.
- **React Router DOM** – Client-side navigation.
- **Lucide React** – Icons.
- **jsPDF** – Generating downloadable PDF reports.

### Backend
- **Node.js** – JavaScript runtime environment.
- **Express.js** – Backend framework and REST API development.
- **MongoDB** – NoSQL database.
- **Mongoose** – MongoDB object modeling.
- **JWT (JSON Web Token)** – Authentication.
- **bcrypt** – Password hashing.
- **dotenv** – Environment variable management.
- **CORS** – Cross-origin resource sharing.

### Development Tools
- Visual Studio Code
- MongoDB Compass
- Git
- GitHub
- Postman (for API testing)

---

## 🏗️ Project Architecture

CarePlus follows a client-server architecture.

```text
                 USER
                   |
                   v
          REACT FRONTEND
                   |
          Axios API Requests
                   |
                   v
          EXPRESS.JS SERVER
                   |
          Authentication
          & Authorization
                   |
                   v
          BACKEND CONTROLLERS
                   |
                   v
             MONGOOSE
                   |
                   v
              MONGODB
```

### Application Workflow

1. Users access the React frontend.
2. Users register or log in.
3. The backend validates credentials.
4. JWT tokens are generated for authenticated users.
5. Protected API requests include the authentication token.
6. Middleware verifies the token and user permissions.
7. Controllers process the requested operations.
8. Mongoose interacts with MongoDB.
9. The backend returns responses to the frontend.
10. React updates the interface based on the response.

---

## 📁 Project Structure

```text
Hospital-Management-System/
│
├── backend/
│   │
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── appointmentController.js
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   ├── notificationController.js
│   │   └── patientController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   ├── Notification.js
│   │   ├── Patient.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── notificationRoutes.js
│   │   └── patientRoutes.js
│   │
│   ├── scripts/
│   │   └── createAdmin.js
│   │
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   │
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── Sidebar.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── Appointments.jsx
│   │   │   ├── Consultation.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── PatientDashboard.jsx
│   │   │   ├── Patients.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── styles/
│   │   │   └── App.css
│   │   │
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🗄️ Database Design

The application uses MongoDB to store application data.

The main database collections are:

### 1. Users
Stores login and account information.

Fields include:
- Name
- Email
- Password (hashed)
- Role
- Phone
- Account status

### 2. Patients
Stores patient-related information.

Fields include:
- Name
- Age
- Gender
- Phone
- Email
- Address
- Disease
- Linked user account

### 3. Doctors
Stores doctor profile information.

Fields include:
- Name
- Specialization
- Qualification
- Experience
- Phone
- Email
- Available days
- Consultation fee
- Linked user account

### 4. Appointments
Stores appointment information.

Fields include:
- Patient ID
- Doctor ID
- Patient name
- Doctor name
- Appointment date
- Appointment time
- Reason
- Appointment status

### 5. Notifications
Stores user-specific notifications.

Fields include:
- User ID
- Notification title
- Message
- Notification type
- Related appointment
- Read status
- Creation date

---

## ⚙️ Installation and Setup

Follow these steps to run the project locally.

### Prerequisites

Install the following software:

- Node.js and npm
- MongoDB Community Server or MongoDB Atlas
- MongoDB Compass (optional, for database visualization)
- Visual Studio Code
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/CarePlus-Hospital-Management-System.git
```

Navigate into the project directory:

```bash
cd CarePlus-Hospital-Management-System
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file inside the backend folder.

Copy the contents of `.env.example` and configure your own values.

### Step 4: Configure MongoDB

For a local MongoDB installation, use:

```env
MONGO_URI=mongodb://127.0.0.1:27017/hospital_management
```

For MongoDB Atlas, replace the value with your own Atlas connection string.

Make sure MongoDB is running and accessible before starting the backend.

### Step 5: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

---

## 🔐 Environment Configuration

The backend requires the following environment variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hospital_management
JWT_SECRET=your_own_secure_secret
```

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGO_URI | MongoDB connection string |
| JWT_SECRET | Secret used for JWT signing and verification |

**Important:** Never upload your actual `.env` file, database credentials, or JWT secret to GitHub.

---

## ▶️ Running the Application

### Start the Backend

Open a terminal:

```bash
cd backend
npm run dev
```

The backend server runs at:

```text
http://localhost:5000
```

The root endpoint can be checked at:

```text
http://localhost:5000/
```

### Start the Frontend

Open a second terminal:

```bash
cd frontend
npm run dev
```

The frontend is available at:

```text
http://localhost:5173
```

Open the frontend URL in your browser to access CarePlus.

---

## 🔗 API Endpoints

The backend exposes REST API endpoints under `/api`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in a user |

### Patients

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/patients` | Retrieve patient records |
| POST | `/api/patients` | Add a patient |
| GET | `/api/patients/:id` | Retrieve a patient by ID |
| PUT | `/api/patients/:id` | Update patient details |
| DELETE | `/api/patients/:id` | Delete a patient |
| GET | `/api/patients/my-record` | Retrieve the logged-in patient's record |
| POST | `/api/patients/:id/link-account` | Link a patient account |

### Doctors

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/doctors` | Retrieve doctor records |
| POST | `/api/doctors` | Add a doctor |
| GET | `/api/doctors/:id` | Retrieve a doctor by ID |
| PUT | `/api/doctors/:id` | Update doctor details |
| DELETE | `/api/doctors/:id` | Delete a doctor |
| POST | `/api/doctors/:id/link-account` | Link a doctor account |

### Appointments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/appointments` | Retrieve appointments |
| POST | `/api/appointments` | Book an appointment |
| GET | `/api/appointments/:id` | Retrieve an appointment |
| PUT | `/api/appointments/:id` | Update an appointment |
| DELETE | `/api/appointments/:id` | Delete an appointment |

### Notifications

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications` | Retrieve notifications |
| PATCH | `/api/notifications/read-all` | Mark all notifications as read |
| PATCH | `/api/notifications/:id/read` | Mark one notification as read |
| DELETE | `/api/notifications/:id` | Delete a notification |

**Note:** Protected endpoints require a valid JWT authentication token. Access also depends on the user's role.

---

## 🔒 Authentication and Security

CarePlus implements several basic application security mechanisms:

- JWT-based user authentication.
- Password hashing using bcrypt.
- Protected API routes.
- Role-based authorization middleware.
- User-specific patient record access.
- User-specific notification access.
- Environment variables for sensitive configuration.
- Server-side validation of application data.

---

## 📸 Application Screenshots

Add screenshots of your actual running application in this section.

Suggested screenshots:

1. Login Page
2. Registration Page
3. Admin Dashboard
4. Patient Management
5. Doctor Management
6. Appointment Management
7. Consultation Page
8. Patient Dashboard
9. Notification Panel

You can store screenshots in a folder named `screenshots/` and display them using Markdown.

Example:

```markdown
![Admin Dashboard](screenshots/admin-dashboard.png)
```

---

## 🚀 Future Enhancements

Potential improvements for future versions include:

- Online payment integration for consultations.
- Email and SMS appointment reminders.
- Doctor availability calendar.
- Advanced medical record management.
- Patient prescription management.
- Advanced reporting and analytics.
- Cloud deployment.
- Automated testing.
- Improved audit logging and security controls.

---

## 📚 Learning Outcomes

Developing this project helped me understand and practice:

- Full-stack application development using the MERN stack.
- Designing and implementing RESTful APIs.
- MongoDB database modeling with Mongoose.
- React component-based development.
- Client-server communication using Axios.
- JWT authentication and role-based access.
- CRUD operations.
- Form validation and error handling.
- Appointment scheduling and notifications.
- Git and GitHub version control.

---

---
## 📸Screenshots
<img width="1893" height="887" alt="Screenshot 2026-12-27 220013" src="https://github.com/user-attachments/assets/8719d8b4-1ff2-444c-a579-2864f45347ed" />
<img width="1906" height="876" alt="Screenshot 2026-12-27 220254" src="https://github.com/user-attachments/assets/788d1b4d-658b-49b4-8b4e-a7673aae86cf" />
<img width="1742" height="897" alt="Screenshot 2026-12-27 220200" src="https://github.com/user-attachments/assets/1212e23b-df48-4bde-ba13-b48883919ae9" />
<img width="1876" height="887" alt="Screenshot 2026-12-27 220643" src="https://github.com/user-attachments/assets/d7d79867-baf6-4954-b54c-b3adb99ec487" />
<img width="1885" height="898" alt="Screenshot 2026-12-27 220409" src="https://github.com/user-attachments/assets/ca117cba-a4cf-4e35-bda2-745551e57b42" />
<img width="476" height="677" alt="Screenshot 2026-12-27 221001" src="https://github.com/user-attachments/assets/8ba41fef-140c-4902-bade-03efee94fcf9" />
<img width="266" height="138" alt="Screenshot 2026-12-27 220912" src="https://github.com/user-attachments/assets/597a2ca0-6077-4853-9521-83239fcde81f" />
<img width="1867" height="883" alt="Screenshot 2026-12-27 220739" src="https://github.com/user-attachments/assets/a3ff995f-3cab-49ff-b932-b42614918c6c" />

---
## 👩‍💻 Author

**Boggavarapu Naga Sai Lakshmi Nishitha**

Aspiring Software Engineer | Full Stack Web Development | Artificial Intelligence

GitHub: https://github.com/2300033708

---

## ⭐ Support

If you find this project useful or interesting, consider giving this repository a star!

---

**Project:** CarePlus – Hospital Management System  
**Category:** Full Stack Web Development  
**Technology:** MERN Stack  
**Status:** Developed




