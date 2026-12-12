# EasyLaundry

A full-stack web-based laundry booking and management system developed to streamline laundry service reservations, customer order tracking, payment verification, and administrative operations through a centralized platform.

The system provides separate workflows for customers and administrators, allowing customers to browse laundry services, schedule pickups, submit payment receipts, and monitor their orders, while administrators manage services, customers, bookings, payments, and operational schedules.

## Technical Documentation

For the complete system architecture, database design, application workflows, security implementation, technical limitations, and development documentation, see:

[EasyLaundry - Technical Documentation](docs/EasyLaundry%20-%20Technical%20Documentation.pdf)

## Features

### Customer Management
- Customer registration
- Email verification
- Google authentication integration
- Account management
- Password recovery
- Password reset
- Protected routes
- Role-based access

### Laundry Services
- Browse available laundry services
- Service descriptions and pricing
- Active service management
- Administrative service creation
- Administrative service editing
- Administrative service deletion
- Service availability management

### Booking Management
- Online laundry booking
- Multiple service selection
- Quantity management
- Pickup address submission
- Pickup date selection
- Pickup time slot selection
- Special instructions
- Automatic order number generation
- Order confirmation
- Order history
- Order details
- Order status tracking
- Order status history

### Pickup Schedule
- Pickup date management
- Available time slots
- Schedule overview
- Upcoming pickup schedules
- Schedule information associated with customer orders
- Asia/Manila timezone-based schedule calculations

### Payment Management
- GCash payment method
- Payment receipt submission
- Image file validation
- Payment verification
- Payment approval
- Payment rejection
- Rejection reason recording
- Payment status tracking
- Payment verification history
- Payment receipt management

### Order Statuses
- Awaiting Payment
- Confirmed
- Processing
- Ready for Pickup
- Ready for Delivery
- Completed
- Cancelled

### Notifications
- New booking notifications
- Payment verification notifications
- Order status notifications
- Administrative notifications
- Real-time notification updates
- Notification counters

### Email Notifications
- Email verification
- Password recovery
- Password reset
- New booking notifications
- Order status updates
- Administrator login notifications
- Transactional email delivery through Resend

### Dashboard & Analytics

**Administrator**
- Total customers
- Total orders
- Order statistics
- Payment statistics
- Revenue reporting
- Upcoming pickup schedules
- Order status distribution
- Recent operational activity

**Customer**
- Customer dashboard
- Total orders
- Active orders
- Completed orders
- Recent bookings
- Upcoming pickup schedules
- Order status overview
- Quick access to laundry services

### Laundry Assistant
- Customer-facing Laundry Assistant
- Predefined responses
- Keyword-based message recognition
- Laundry service-related assistance
- Basic customer inquiries

The current Laundry Assistant uses predefined, rule-based responses rather than an external AI or large language model integration.

## Technology Stack

### Frontend
- React 19
- TypeScript
- Vite
- React Router
- React Hook Form
- Zod
- Axios
- Motion
- Recharts
- Lucide React
- Socket.IO Client

### Backend
- Node.js
- Express 5
- TypeScript
- Socket.IO
- PostgreSQL
- JWT
- bcrypt
- Google OAuth
- Resend
- Multer
- file-type
- Helmet
- CORS
- Zod

### Development Tools
- Git
- GitHub
- npm
- Visual Studio Code
- PostgreSQL

## Database

The application uses PostgreSQL as its relational database.

Primary tables include:

- users
- services
- orders
- order_items
- payments
- payment_receipts
- payment_verifications
- schedules
- order_status_history
- notifications
- email_verification_tokens
- password_reset_tokens

The database stores customer accounts, laundry services, bookings, order items, payment records, pickup schedules, status history, notifications, and authentication-related tokens.

Relational constraints and foreign keys are used to maintain relationships between customers, services, orders, payments, schedules, and other system records.

The database also uses transactional operations to maintain consistency throughout important booking and payment workflows.

Database resources are located in:

`server/database/`

- `easylaundry-postgresql-schema.sql` — PostgreSQL database schema.
- `migrate-sqlserver-to-postgres.ts` — SQL Server to PostgreSQL migration utility.
- `migrations/` — Database migration scripts.

## Authentication & Authorization

The system implements:

- Email and password authentication
- JWT-based authentication
- Password hashing using bcrypt
- Email verification
- Password recovery and reset
- Google authentication integration
- Role-based authorization
- Protected routes
- Account status validation
- Verified email requirements for booking operations

The system defines three roles:

- Customer
- Staff
- Administrator

Each role has different permissions and access to system functionality. Customer and administrative workflows are implemented, while staff operational functionality remains incomplete.

## Payment Processing

The system uses GCash as its designated payment method.

Customers submit payment receipts through the application, which are subsequently reviewed by administrators.

Payment processing includes:

- Payment receipt uploads
- File type and signature validation
- File size restrictions
- Secure receipt storage
- Administrative payment approval
- Administrative payment rejection
- Payment verification records
- Order status updates following payment approval

The system currently uses manual payment verification and does not integrate directly with a GCash payment gateway.

## Real-Time Communication

Socket.IO is used to provide real-time notification functionality throughout the system.

Real-time features include:

- New booking notifications
- Payment verification notifications
- Order status notifications
- Administrative notification updates
- Notification counters

Customers and administrators can receive relevant updates without manually refreshing the application.

## Email Integration

Resend is used to handle transactional email delivery throughout the application.

Email functionality includes:

- Email verification messages
- Password recovery messages
- Password reset messages
- Order status update notifications
- New booking notifications for administrators
- Administrator login notifications

The system uses configurable environment variables for email service credentials, sender configuration, and application URLs.

## Security Implementation

The application implements several security measures:

- JWT authentication
- Password hashing
- Role-based access control
- Protected backend routes
- Database-backed account validation
- Parameterized SQL queries
- Request validation using Zod
- HTTP security headers through Helmet
- Configured CORS policies
- Secure password reset token handling
- Payment receipt file validation
- Restricted receipt access
- Randomized receipt filenames

Environment variables and private customer payment receipts are excluded from version control.

## Requirements

- Windows
- Node.js
- npm
- PostgreSQL
- Git
- Modern Web Browser

## Running the Project

### 1. Clone the Repository

```bash
git clone https://github.com/Mollytovvv/EasyLaundry.git
cd EasyLaundry
```

### 2. Install Dependencies

Install the backend dependencies:

```bash
cd server
npm install
```

Install the frontend dependencies:

```bash
cd ../client
npm install
```

### 3. Configure Environment Variables

Configure the required environment variables for both the frontend and backend.

Use the provided environment example files as references where available.

Configure the necessary credentials and application settings, including:

- PostgreSQL database connection
- JWT secret
- Google OAuth credentials
- Resend API key
- Email sender configuration
- Frontend and backend application URLs
- Administrator notification email

Do not commit actual environment files or expose private credentials.

### 4. Configure the Database

Create a PostgreSQL database and initialize its schema using:

`server/database/easylaundry-postgresql-schema.sql`

Configure the backend database connection to match your PostgreSQL environment.

### 5. Start the Backend Server

Open a terminal:

```bash
cd server
npm run dev
```

### 6. Start the Frontend Development Server

Open another terminal:

```bash
cd client
npm run dev
```

The frontend and backend should now be running locally using their respective development configurations.

## Project Structure

```text
EasyLaundry/
│
├── Screenshots/
│   └── EasyLaundry/
│       ├── Admin/
│       ├── AI Assistant/
│       ├── Email Authentication/
│       ├── Login Page/
│       └── User/
│
├── client/
│   └── src/
│       ├── admin/
│       │   ├── dashboard/
│       │   ├── navigation/
│       │   ├── orders/
│       │   ├── payments/
│       │   ├── schedules/
│       │   ├── services/
│       │   ├── settings/
│       │   ├── shared/
│       │   └── users/
│       │
│       ├── auth/
│       ├── contexts/
│       ├── customer/
│       │   ├── ai-assistant/
│       │   ├── booking/
│       │   ├── dashboard/
│       │   ├── orders/
│       │   └── payments/
│       │
│       ├── assets/
│       ├── services/
│       ├── shared/
│       ├── staff/
│       ├── styles/
│       │   ├── admin/
│       │   ├── shared/
│       │   └── user/
│       │
│       ├── layouts/
│       ├── types/
│       └── utils/
│
├── server/
│   ├── database/
│   │   ├── migrations/
│   │   ├── easylaundry-postgresql-schema.sql
│   │   └── migrate-sqlserver-to-postgres.ts
│   │
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── sockets/
│       └── utils/
│
├── docs/
│   └── EasyLaundry - Technical Documentation.pdf
│
├── .gitignore
└── README.md
```

## Project Status

**Functional Full-Stack Development Project**

The primary customer and administrative workflows have been implemented and have undergone local development and manual testing.

The current version focuses on demonstrating full-stack application development, laundry booking workflows, order management, payment verification, database integration, authentication, automated email notifications, and real-time communication.

Some functionality remains limited or incomplete, particularly staff operational workflows and production infrastructure.

Before production deployment, additional security testing, regression testing, automated testing, performance testing, persistent file storage configuration, and deployment validation would be required.

### Future Improvements

- Completion of staff operational workflows
- AI-powered Laundry Assistant integration
- Payment gateway integration
- Persistent conversation history
- External payment receipt storage
- Expanded automated testing
- Performance optimization
- Improved monitoring and logging
- Production deployment

## Developer Role

**Software Engineer / Full-Stack Developer**

Responsible for:

- System architecture and design
- Frontend development
- Backend development
- React and TypeScript development
- Node.js and Express development
- PostgreSQL database design and integration
- Database migration
- Authentication and authorization
- Role-based access control
- Customer booking workflows
- Order management
- Payment receipt submission and verification
- Email notification integration
- Resend implementation
- Real-time notification implementation using Socket.IO
- Dashboard and analytics development
- UI/UX implementation
- System integration
- Functional testing
- Debugging and optimization
- Technical documentation

## Project Purpose

EasyLaundry was developed as a full-stack software engineering project to understand and implement the operational workflows of a laundry service business.

Rather than building a basic CRUD application, the system was designed around actual business processes, including customer registration, service selection, laundry booking, pickup scheduling, payment receipt submission, administrative verification, order processing, notifications, and operational monitoring.

The project also involved implementing authentication, role-based authorization, relational database design, transactional operations, automated email delivery, and real-time communication.

The goal was not simply to create a functional laundry booking application, but to approach the project from an engineering perspective by planning the system, designing its architecture, implementing its workflows, testing its functionality, identifying limitations, and improving the application throughout development.

## Author

**Ralph Michael M. Molina**

GitHub: [Mollytovvv](https://github.com/Mollytovvv)