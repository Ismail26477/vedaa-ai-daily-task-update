# MongoDB Setup Guide

## Your MongoDB Connection

Your MongoDB cluster is already set up at:
- **Cluster**: vedaa-ai (vedaa-ai.blmd84r.mongodb.net)
- **Database**: vedaa-Ai
- **Username**: vedaa
- **Password**: vedaa123

## Collections Created

The application automatically creates the following collections:

### 1. **users** (Employee Management)
```json
{
  "_id": "string",
  "email": "string",
  "password": "bcrypt_hash",
  "name": "string",
  "role": "admin|manager|employee|editor",
  "managerId": "string (optional)",
  "createdAt": "Date"
}
```

### 2. **tasks** (Daily Task Tracking)
```json
{
  "_id": "string",
  "employeeId": "string",
  "employeeName": "string",
  "date": "YYYY-MM-DD",
  "checkInTime": "HH:mm",
  "checkOutTime": "HH:mm",
  "projectName": "string",
  "workingHours": "number",
  "workDone": "string",
  "researchDone": "string",
  "employeeRemarks": "string",
  "managerRemarks": "string",
  "adminRemarks": "string",
  "status": "pending|reviewed|approved",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### 3. **editorTasks** (Video Deliverables)
```json
{
  "_id": "string",
  "editorId": "string",
  "editorName": "string",
  "submissionDate": "YYYY-MM-DD",
  "videoDeliverables": [
    {
      "id": "string",
      "title": "string",
      "driveLink": "string"
    }
  ],
  "remarks": "string",
  "managerRemarks": "string",
  "adminRemarks": "string",
  "status": "pending|reviewed|approved",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

## Running the Application

### One-Click Startup
```bash
npm run dev
```

This command starts both:
- **Backend Server** on http://localhost:5000
- **Frontend Client** on http://localhost:8080

### Manual Commands
```bash
# Start only backend
npm run dev:server

# Start only frontend
npm run dev:client

# Build for production
npm run build
```

## Default Test Credentials

Admin
- Email: admin@company.com
- Password: admin123

Manager
- Email: manager@company.com
- Password: manager123

Employee
- Email: employee@company.com
- Password: employee123

Editor
- Email: editor@company.com
- Password: editor123

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Editor Tasks
- `GET /api/editor-tasks` - Get all editor tasks
- `POST /api/editor-tasks` - Create new editor task
- `PUT /api/editor-tasks/:id` - Update editor task

## Troubleshooting

### Port 5000 already in use
```bash
# Find and kill process using port 5000
lsof -i :5000
kill -9 <PID>
```

### MongoDB Connection Error
- Verify your internet connection
- Check MongoDB credentials in `.env.local`
- Ensure MongoDB cluster is active in Atlas dashboard

### CORS Errors
The backend is configured to allow requests from http://localhost:8080

## Next Steps

1. Install dependencies: `npm install`
2. Create `.env.local` with your MongoDB connection string
3. Run `npm run dev` to start both frontend and backend
4. Navigate to http://localhost:8080 to access the application
