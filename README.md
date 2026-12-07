# Complaint & Service Request Portal

A full-stack web app where employees/customers can submit complaints, track progress, and communicate with support staff. Support staff can manage, assign, prioritize, and resolve complaints.

## Tech Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Node.js, Express.js
- Database: MongoDB with Mongoose
- Auth: JWT
- API testing: Postman

## Setup

1. Clone the repo and install dependencies:

```
npm install
```

2. Create a `.env` file in the project root:

```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/complaint-portal
JWT_SECRET=your-secret-key-here
```

3. Make sure MongoDB is running locally (or use an Atlas connection string in `MONGO_URI`).

4. Run the server:

```
npm run dev
```

5. Open the app in a browser:

```
http://localhost:5000/login.html
```

## User Roles

- **Requester**: register/login, submit complaints, view own complaints, comment, edit while Open.
- **Support**: view/manage all complaints, assign, change status/priority, add internal notes, view dashboard stats.

Note: new registrations are always created as REQUESTER. A SUPPORT account was created manually for testing/demo via the register endpoint with `"role": "SUPPORT"` in the request body.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| POST | /api/auth/logout | Logout |
| GET | /api/complaints | List complaints visible to the user |
| POST | /api/complaints | Submit a complaint (requester) |
| GET | /api/complaints/:id | View complaint details |
| PUT | /api/complaints/:id | Update complaint fields |
| PATCH | /api/complaints/:id/status | Update status (support) |
| PATCH | /api/complaints/:id/assign | Assign support staff (support) |
| POST | /api/complaints/:id/comments | Add a comment |
| GET | /api/complaints/:id/comments | List comments |
| GET | /api/complaints/:id/history | View activity history |
| GET | /api/dashboard/stats | Dashboard statistics (support) |

## Project Structure

```
complaint-portal/
├── config/db.js
├── controllers/
├── middleware/
├── models/
├── routes/
├── utils/
├── public/        (frontend)
├── server.js
└── .env
```

## Postman

A Postman collection is included as `complaint-portal.postman_collection.json` with example requests for every endpoint.