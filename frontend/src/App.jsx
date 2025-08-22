import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // your React app
    methods: ["GET", "POST"]
  }
});

// Store users in rooms
const rooms = {};

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  // Handle join room
  socket.on("join", ({ roomId, userName }) => {
    socket.join(roomId);

    if (!rooms[roomId]) rooms[roomId] = [];
    rooms[roomId].push(userName);

    io.to(roomId).emit("userJoined", rooms[roomId]);
    console.log(`${userName} joined room ${roomId}`);
  });

  // Handle code change
  socket.on("codeChange", ({ roomId, code }) => {
    socket.to(roomId).emit("codeUpdate", code);
  });

  // Handle typing
  socket.on("typing", ({ roomId, userName }) => {
    socket.to(roomId).emit("userTyping", userName);
  });

  // Handle language change
  socket.on("languageChange", ({ roomId, language }) => {
    socket.to(roomId).emit("languageUpdate", language);
  });

  // Handle leave room
  socket.on("leaveRoom", () => {
    for (let roomId in rooms) {
      rooms[roomId] = rooms[roomId].filter((user) => user !== socket.id);
      io.to(roomId).emit("userJoined", rooms[roomId]);
    }
    socket.leaveAll();
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    for (let roomId in rooms) {
      rooms[roomId] = rooms[roomId].filter((user) => user !== socket.id);
      io.to(roomId).emit("userJoined", rooms[roomId]);
    }
  });
});

server.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
