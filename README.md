# 📅 Bookify - Smart Booking Platform

Bookify is a complete booking management platform that allows professionals and teams to coordinate schedules automatically, without conflicts, and with full calendar integration.

## 🎯 Problem It Solves

**Professionals and teams waste time:**

- ❌ Coordinating schedules via email
- ❌ Confusing time zones
- ❌ No automated reminders
- ❌ No calendar integration

**Bookify enables:**

- ✅ Publish availability
- ✅ Automatic bookings
- ✅ No schedule conflicts
- ✅ Real calendar integration

## 🏗️ System Architecture

```
React Frontend
      ↓
Node.js API (NestJS)
      ↓
Availability Engine
Booking Engine
Calendar Integration
      ↓
PostgreSQL
```

## 🛠️ Technology Stack

### Frontend

- **React** - Interactive UI and date handling
- **TypeScript** - Type safety
- **Tailwind CSS** - Modern styling
- **Vite** - Fast build tool
- **React Router** - Navigation
- **Zustand** - State management
- **date-fns / Luxon** - Date and timezone handling

### Backend

- **NestJS** - Robust framework with decorators
- **TypeScript** - Type safety
- **Prisma** - Modern ORM
- **PostgreSQL** - Relational database
- **Passport** - Authentication (Google OAuth, JWT)
- **Google Calendar API** - Calendar integration
- **Resend** - Email sending

## 📦 System Modules

### 🔐 Auth Module

- Google OAuth login
- JWT tokens
- Route protection

### 📅 Availability Module

- Define active days
- Available hours
- Appointment duration
- Buffers between bookings

### 📖 Booking Module

- Create bookings
- Validate conflicts
- Temporary locks
- Automatic confirmation

### 🌍 Timezone Engine

- Automatic detection
- Safe conversion
- Store in UTC

### 🔔 Notification Module

- Confirmation email
- Reminder email
- Cancellation notifications

### 🔗 Calendar Integration

- Event synchronization
- Event cancellation
- Webhooks (ready)

## 🗄️ Data Model

```prisma
User
- id
- email
- name
- timezone

Availability
- id
- dayOfWeek (0-6)
- startTime
- endTime
- duration
- buffer
- userId

Booking
- id
- startAt (UTC)
- endAt (UTC)
- guestEmail
- guestName
- timezone
- status
- calendarEventId
- userId

CalendarAccount
- id
- provider
- accessToken
- refreshToken
- userId
```

## 🚀 Installation

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone the repository

```bash
git clone <repository-url>
cd bookify
```

### 2. Install dependencies

```bash
npm run install:all
```

### 3. Configure Database

```bash
# Create PostgreSQL database
createdb bookify

# Configure environment variables
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials
```

### 4. Configure Prisma

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

### 5. Configure Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google Calendar API
4. Create OAuth 2.0 credentials
5. Add `http://localhost:3000/api/auth/google/callback` as redirect URI
6. Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`

### 6. Configure Resend (Optional)

1. Create an account at [Resend](https://resend.com)
2. Get your API key
3. Update `RESEND_API_KEY` in `.env`

### 7. Run the application

```bash
# From project root
npm run dev

# Or run separately:
# Backend
cd backend && npm run start:dev

# Frontend
cd frontend && npm run dev
```

## 📖 Usage

### Main Flow

1. **Host defines availability**
   - Login with Google
   - Configure available hours per day
   - Define appointment duration and buffers

2. **System generates public link**
   - Each host has a unique link: `/book/:userId`
   - Share the link with your clients

3. **Guest selects time slot**
   - Access the public link
   - Select available date and time
   - Complete contact information

4. **Automatic confirmation**
   - Event is created in Google Calendar
   - Automatic emails to host and guest
   - Booking confirmed

### Main Endpoints

#### Authentication

- `GET /api/auth/google` - Initiates OAuth flow
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/me` - Gets user profile

#### Availability

- `GET /api/availability` - Lists user availability
- `POST /api/availability` - Creates new availability
- `PUT /api/availability/:id` - Updates availability
- `DELETE /api/availability/:id` - Deletes availability

#### Bookings

- `GET /api/booking` - Lists all bookings
- `GET /api/booking/upcoming` - Upcoming bookings
- `GET /api/booking/public/:userId/slots` - Available slots (public)
- `POST /api/booking` - Creates new booking
- `DELETE /api/booking/:id` - Cancels booking

## 🧪 Solved Complex Cases

### ✅ Schedule Conflicts

- Database validation
- Google Calendar verification
- Double booking prevention

### ✅ Temporary Locks

- System ready for temporary locks during booking process

### ✅ Real Time Zones

- Automatic UTC ↔ User timezone conversion
- Automatic guest timezone detection
- Safe storage in UTC

### ✅ Cancelled Events

- Google Calendar synchronization
- Automatic notifications
- Status update

### ✅ Incoming Webhooks

- Structure ready for Google Calendar webhooks
- `/api/calendar/webhook` endpoint ready

## 🔒 Security

- JWT authentication
- OAuth 2.0 with Google
- Data validation with class-validator
- Route protection in frontend and backend
- Tokens stored securely

## 📝 Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/bookify"

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Email
RESEND_API_KEY=your-resend-api-key
EMAIL_FROM=noreply@bookify.com

# App
PORT=3000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

## 🧠 What This Project Demonstrates

- ✅ Complex date and timezone handling
- ✅ Real integrations with external APIs (Google Calendar)
- ✅ Webhooks and asynchronous events
- ✅ Robust backend with NestJS
- ✅ Complex UX with React
- ✅ Scalable architecture
- ✅ Senior level development

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome. Please:

1. Fork the project
2. Create a branch for your feature (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Contact

For questions or support, open an issue in the repository.

---

Developed with ❤️ using NestJS and React
