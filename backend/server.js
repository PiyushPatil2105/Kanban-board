const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

let tasks = [];

// API reset endpoint for testing
app.get("/api/reset", (req, res) => {
  tasks = [];
  io.emit("sync:tasks", tasks);
  res.status(200).send("Reset successful");
});

io.on("connection", (socket) => {
  console.log("A user connected");

  // Send initial list of tasks to the newly connected client
  socket.emit("sync:tasks", tasks);

  // Handle task creation
  socket.on("task:create", (task) => {
    const newTask = {
      ...task,
      id: task.id || Date.now().toString(),
      createdAt: new Date().toISOString(),
      attachments: task.attachments || []
    };
    tasks.push(newTask);
    io.emit("sync:tasks", tasks);
  });

  // Handle task updates
  socket.on("task:update", (updatedTask) => {
    tasks = tasks.map((t) => (t.id === updatedTask.id ? { ...t, ...updatedTask } : t));
    io.emit("sync:tasks", tasks);
  });

  // Handle moving tasks between columns
  socket.on("task:move", ({ taskId, targetStatus }) => {
    tasks = tasks.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t));
    io.emit("sync:tasks", tasks);
  });

  // Handle task deletion
  socket.on("task:delete", (taskId) => {
    tasks = tasks.filter((t) => t.id !== taskId);
    io.emit("sync:tasks", tasks);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected");
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
