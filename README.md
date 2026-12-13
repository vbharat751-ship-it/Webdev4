# Lab 4 – Secure Connect and Communication Platform

A simple Node.js backend for Web Dev III Unit 4.

## Features
- Signup and login
- Password hashing with bcrypt
- JWT authentication
- Protected routes
- Role-based access control example
- Notes CRUD API
- Real-time chat with Socket.IO
- Node.js EventEmitter events

## Requirements
Install Node.js (LTS).

## Run the project

1. Open this folder in VS Code.
2. Open the terminal and run:

```bash
npm install
```

3. Copy `.env.example` and rename the copy to `.env`.
4. Start the server:

```bash
npm start
```

Server URL: `http://localhost:5000`

Data is stored in `data.json` so it remains available after restarting the server. This keeps the lab implementation simple and avoids requiring a separate database installation.

## Test using Postman

### 1. Signup
- Method: `POST`
- URL: `http://localhost:5000/api/auth/signup`
- Body → raw → JSON:

```json
{
  "username": "victor",
  "email": "victor@example.com",
  "password": "123456"
}
```

### 2. Login
- Method: `POST`
- URL: `http://localhost:5000/api/auth/login`
- Body → raw → JSON:

```json
{
  "email": "victor@example.com",
  "password": "123456"
}
```

Copy the token from the response.

### 3. Access protected profile
- Method: `GET`
- URL: `http://localhost:5000/api/profile`
- Authorization → Bearer Token → paste the token.

Try it without a token first. It should return `401 No token provided`.

### 4. Create a note
- Method: `POST`
- URL: `http://localhost:5000/api/notes`
- Authorization → Bearer Token → paste the token.
- Body → raw → JSON:

```json
{
  "title": "My First Note",
  "content": "This is my first note for Web Dev III."
}
```

### 5. Get notes
- Method: `GET`
- URL: `http://localhost:5000/api/notes`
- Add the same Bearer Token.

### 6. Update a note
- Method: `PUT`
- URL: `http://localhost:5000/api/notes/NOTE_ID`
- Replace `NOTE_ID` with the id returned when you created the note.
- Body → raw → JSON:

```json
{
  "title": "Updated Note",
  "content": "This note has been updated."
}
```

### 7. Delete a note
- Method: `DELETE`
- URL: `http://localhost:5000/api/notes/NOTE_ID`
- Add the Bearer Token.

### 8. Admin route (RBAC example)
- Method: `GET`
- URL: `http://localhost:5000/api/admin`
- A normal signup creates a `user` role, so this route returns `403`.
- For a classroom demonstration only, change that user's role to `admin` in `data.json`, restart the server, log in again and test the route.

## Test real-time chat

Use two browser tabs or a Socket.IO client. Connect both clients to:

`http://localhost:5000`

Then emit:

```javascript
socket.emit("joinRoom", "general");
socket.emit("chatMessage", {
  room: "general",
  username: "Victor",
  message: "Hello everyone!"
});
```

Listen for incoming messages:

```javascript
socket.on("chatMessage", (data) => {
  console.log(data);
});
```

Both clients that joined `general` receive the message.

## Important endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/signup` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/profile` | Protected profile |
| GET | `/api/admin` | Admin-only route |
| GET | `/api/notes` | Read personal notes |
| POST | `/api/notes` | Create note |
| PUT | `/api/notes/:id` | Update note |
| DELETE | `/api/notes/:id` | Delete note |

## Concepts used
Node.js, Express.js, bcrypt, JWT, middleware, protected routes, RBAC, dotenv, Socket.IO, EventEmitter and file-based data persistence.
