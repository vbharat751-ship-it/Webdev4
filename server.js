require("dotenv").config();

const express = require("express");
const http = require("http");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const fs = require("fs");
const path = require("path");
const EventEmitter = require("events");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const events = new EventEmitter();

app.use(express.json());

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "development_secret_change_me";
const DATA_FILE = path.join(__dirname, "data.json");

function loadData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return { users: [], notes: [] };
  }
}

let data = loadData();

function saveData() {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}
events.on("userRegistered", (username) => {
  console.log(`Event: New user registered - ${username}`);
});

events.on("noteCreated", (title) => {
  console.log(`Event: New note created - ${title}`);
});
function authenticateToken(req, res, next) {
  const header = req.headers.authorization;
  const token = header && header.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid or expired token" });
    req.user = user;
    next();
  });
}
function adminOnly(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
}
app.get("/", (req, res) => {
  res.json({ message: "Secure Connect Platform API is running" });
});
app.post("/api/auth/signup", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Please enter username, email and password" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    if (data.users.some((u) => u.email === email)) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      id: Date.now().toString(),
      username,
      email,
      password: hashedPassword,
      role: "user"
    };

    data.users.push(user);
    saveData();
    events.emit("userRegistered", username);

    res.status(201).json({
      message: "User registered successfully",
      user: { id: user.id, username: user.username, email: user.email, role: user.role }
    });
  } catch (error) {
    res.status(500).json({ message: "Signup failed" });
  }
});
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = data.users.find((u) => u.email === email);

  if (!user) return res.status(401).json({ message: "Invalid email or password" });

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );

  res.json({ message: "Login successful", token });
});
app.get("/api/profile", authenticateToken, (req, res) => {
  res.json({ message: "Protected route accessed", user: req.user });
});
app.get("/api/admin", authenticateToken, adminOnly, (req, res) => {
  res.json({ message: "Welcome, admin" });
});
app.get("/api/notes", authenticateToken, (req, res) => {
  const notes = data.notes.filter((note) => note.owner === req.user.id);
  res.json(notes);
});
app.post("/api/notes", authenticateToken, (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }

  const note = {
    id: Date.now().toString(),
    title,
    content,
    owner: req.user.id,
    createdAt: new Date().toISOString()
  };

  data.notes.push(note);
  saveData();
  events.emit("noteCreated", title);
  res.status(201).json(note);
});
app.put("/api/notes/:id", authenticateToken, (req, res) => {
  const note = data.notes.find(
    (n) => n.id === req.params.id && n.owner === req.user.id
  );

  if (!note) return res.status(404).json({ message: "Note not found" });

  note.title = req.body.title || note.title;
  note.content = req.body.content || note.content;
  saveData();
  res.json({ message: "Note updated", note });
});
app.delete("/api/notes/:id", authenticateToken, (req, res) => {
  const index = data.notes.findIndex(
    (n) => n.id === req.params.id && n.owner === req.user.id
  );

  if (index === -1) return res.status(404).json({ message: "Note not found" });

  data.notes.splice(index, 1);
  saveData();
  res.json({ message: "Note deleted successfully" });
});
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  socket.on("joinRoom", (roomName) => {
    socket.join(roomName);
    socket.emit("message", `You joined room: ${roomName}`);
  });

  socket.on("chatMessage", ({ room, username, message }) => {
    if (!room || !message) return;
    io.to(room).emit("chatMessage", {
      username: username || "Anonymous",
      message,
      time: new Date().toLocaleTimeString()
    });
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
