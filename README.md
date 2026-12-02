EventHive API
A RESTful Event Management API built with Node.js, Express,
TypeScript, and PostgreSQL.
Project Links

- GitHub: <a href="https://github.com/nathbiswa/L2-Assignment-2" target="_blank" rel="noopener noreferrer">
  gitHub repo link
  </a>
- Live API: <a href="https://l2-assignment-backend-link.vercel.app" target="_blank" rel="noopener noreferrer">
  live vercel link
  </a>
- Interview Videos: <a href="https://drive.google.com/drive/folders/1icaizQoXKi6ZnaZztcmG0QUK3ayQwugH?usp=sharing" target="_blank" rel="noopener noreferrer">
  Live Server
  </a>

  answers
  Features

- User registration and login with JWT.
- Password hashing using bcrypt.
- Organizer and attendee roles.
- Event creation, viewing, updating, and deletion.
- Ticket booking, booking history, and cancellation.
- PostgreSQL database with protected routes.
  Technology
  Node.js · Express · TypeScript · PostgreSQL · pg · JWT · bcrypt · tsup
  Installation
  git clone PASTE_GITHUB_LINK
  cd L2-Assignment-2
  npm install
  Create a .env file in the project root:
  PORT=5000
  DATABASE_URL=your_postgresql_connection_string
  JWT_SECRET=your_jwt_secret
  NODE_ENV=development
  Build and run:
  npm run build
  npm start
  For development:
  npm run dev
  Keep real credentials in .env; do not commit this file. Add a
  .env.example with placeholder values:
  PORT=5000
  DATABASE_URL=postgresql://username:password@host:5432/database_name
  JWT_SECRET=replace_with_your_secret
  NODE_ENV=development
  Authentication
  Protected routes require this header:
  Authorization: Bearer YOUR_JWT_TOKEN
- Organizer: Can create events and update/delete their own events.
- Attendee: Can view events and book tickets.
- Users can access and cancel only their own bookings.
  API Documentation
  Base URL:
  http://localhost:5000/api/v1
  Replace with your deployed URL for production.
  Events
  Method Endpoint Access
  POST /events Organizer
  GET /events Public
  GET /events/:id Public
  PATCH /events/:id Organizer (owner only)
  DELETE /events/:id Organizer (owner only)
  Bookings
  Method Endpoint Access
  POST /bookings Authenticated user
  GET /bookings Authenticated user
  PATCH /bookings/:id/cancel Booking owner

Example booking request:
{
"event_id": 1,
"tickets_booked": 2
}
Add the exact register, login, and user endpoints from your route files
before submission.
Response Format
Success:
{
"success": true,
"message": "Operation description",
"data": {}
}
Error:
{
"success": false,
"message": "Error description"
}
HTTP Status Codes

- 200 --- Successful GET, PATCH, or DELETE
- 201 --- Resource created
- 400 --- Invalid input or business-rule failure
- 401 --- Missing or invalid JWT
- 403 --- Insufficient permission or resource not owned by user
- 404 --- Resource not found
- 409 --- Conflict, such as duplicate email or already-cancelled
  booking
- 500 --- Unexpected server error
  Do not expose stack traces or raw SQL errors in API responses.
  Deployment
- Backend: Render / Railway / Vercel
- Database: NeonDB / Supabase / Aiven
- Live URL: https://l2-assignment-backend-link.vercel.app/
  Configure production environment variables in your hosting provider.
  Technical Interview Video
  Google Drive folder (https://drive.google.com/drive/folders/1icaizQoXKi6ZnaZztcmG0QUK3ayQwugH?usp=sharing):

Set folder access to Anyone with the link --- Viewer and test the
link in an incognito window.
Submission Checklist

- [ ] Public GitHub repository link added.
- [ ] Live API URL added and tested.
- [ ] .env.example included.
- [ ] API endpoints checked against the actual route files.
- [ ] Interview video folder link added and tested.
- [ ] At least 10 meaningful Git commits.
      Author
      Name: Bishwa Nath Roy
      Project: EventHive API
