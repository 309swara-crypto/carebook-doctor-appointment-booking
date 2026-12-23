# CareBook – Doctor Appointment Booking System

CareBook is a full-stack web application that allows patients to register, log in, search doctors, book appointments, view their appointments, and cancel bookings.

## Live Demo

**Try CareBook:** https://carebook-doctor-appointment-booking.onrender.com

> Note: The free Render instance may take up to a minute to wake up on the first visit.

## Features

- Patient registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Doctor listing from MongoDB
- Search doctors by name or specialization
- Filter doctors by specialization
- Book appointments with date and time slot
- Double-booking prevention for the same doctor, date, and time
- View booked and cancelled appointments
- Cancel appointments
- Separate pages for login, doctors/booking, and appointments
- Doctors and appointments pages are accessible only after login
- Responsive user interface

## Tech Stack

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcryptjs
- JSON Web Token (JWT)
- dotenv
- CORS

### Deployment
- Render

## Project Structure

```text
doctor-appointment-booking/
├── backend/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── auth.html
│   ├── index.html
│   ├── appointments.html
│   ├── style.css
│   └── script.js
├── .gitignore
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/doctors` | Get all doctors |
| GET | `/api/doctors?search=asha` | Search doctors |
| GET | `/api/doctors?specialization=Cardiologist` | Filter doctors |
| POST | `/api/auth/register` | Register a patient |
| POST | `/api/auth/login` | Login a patient |
| POST | `/api/appointments` | Book an appointment |
| GET | `/api/appointments?phone=PHONE_NUMBER` | Get appointments by phone |
| PATCH | `/api/appointments/:id/cancel` | Cancel an appointment |

## How to Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/309swara-crypto/carebook-doctor-appointment-booking.git
cd carebook-doctor-appointment-booking
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Create environment variables

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Do not commit the real `.env` file to GitHub.

### 4. Start the backend

```bash
npm run dev
```

Then open:

```text
http://localhost:5000
```

The Express server serves both the frontend pages and the API from the same link.

## Future Improvements

- Link appointments directly to the logged-in user account
- Doctor dashboard
- Admin panel
- Online payment
- Appointment reminders
- Doctor reviews and ratings
- Video consultation
- Mobile app version

## Author

**Swara Patil**
TY B.Sc. Computer Science
Aspiring Web Developer
GitHub: https://github.com/309swara-crypto
