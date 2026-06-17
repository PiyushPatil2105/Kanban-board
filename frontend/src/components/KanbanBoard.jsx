import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";
import TaskChart from "./TaskChart";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

function KanbanBoard() {
  const [socket, setSocket] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  // Initialize socket connection
  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      transports: ["websocket"],
      reconnectionAttempts: 5,
    });

    socketInstance.on("connect", () => {
      setIsConnected(true);
      console.log("Connected to WebSocket server");
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
      console.log("Disconnected from WebSocket server");
    });

    socketInstance.on("sync:tasks", (synchronizedTasks) => {
      setTasks(synchronizedTasks || []);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  // Native Drag and Drop logic
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e, columnStatus) => {
    e.preventDefault();
    setDragOverColumn(columnStatus);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData("text/plain");
    
    if (taskId && socket) {
      socket.emit("task:move", { taskId, targetStatus });
    }
  };

  // CRUD socket event triggers
  const handleCreateTask = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId) => {
    if (socket && window.confirm("Are you sure you want to delete this task?")) {
      socket.emit("task:delete", taskId);
    }
  };

  const handleSaveTask = (taskData) => {
    if (!socket) return;

    if (taskData.id) {
      // Edit mode
      socket.emit("task:update", taskData);
    } else {
      // Create mode
      socket.emit("task:create", taskData);
    }
  };

  // Filter tasks into columns
  const getTasksByStatus = (status) => {
    return tasks.filter((t) => t.status === status);
  };

  const columns = [
    { title: "To Do", status: "ToDo" },
    { title: "In Progress", status: "InProgress" },
    { title: "Done", status: "Done" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <header>
        <div>
          <h1>Real-time Kanban Board</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "0.25rem" }}>
            Real-time collaboration workspace
          </p>
        </div>
        <div className="header-actions">
          <span 
            className="loading-sync" 
            style={{ color: isConnected ? "var(--color-done)" : "var(--priority-high)" }}
            data-testid="connection-status"
          >
            {isConnected ? "🟢 Connected & Synced" : "🔴 Reconnecting..."}
          </span>
          <button 
            className="btn btn-primary" 
            onClick={handleCreateTask} 
            data-testid="add-task-btn"
          >
            ➕ Add Task
          </button>
        </div>
      </header>

      <div className="dashboard">
        <TaskChart tasks={tasks} />
        <div 
          style={{ 
            background: "var(--panel-bg)", 
            backdropFilter: "blur(16px)", 
            border: "1px solid var(--panel-border)", 
            borderRadius: "16px",
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center"
          }}
        >
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "0.5rem" }}>Quick Help</h3>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", lineHeight: "1.6" }}>
            Create tasks using the <strong>Add Task</strong> button. Drag and drop task cards between columns below to update their status in real-time. Changes are immediately synchronized with all active project instances.
          </p>
        </div>
      </div>

      <main className="kanban-board">
        {columns.map((col) => {
          const colTasks = getTasksByStatus(col.status);
          const isOver = dragOverColumn === col.status;
          
          return (
            <div
              key={col.status}
              className={`kanban-column ${isOver ? "drag-over" : ""}`}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.status)}
              data-testid={`column-${col.status.toLowerCase()}`}
            >
              <div className={`column-header ${col.status.toLowerCase()}`}>
                <div className="column-title">
                  <span>{col.title}</span>
                  <span className="column-count" data-testid={`count-${col.status.toLowerCase()}`}>
                    {colTasks.length}
                  </span>
                </div>
              </div>
              
              <div className="task-list">
                {colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                    onDragStart={handleDragStart}
                  />
                ))}
                {colTasks.length === 0 && (
                  <div 
                    style={{ 
                      display: "flex", 
                      alignItems: "center", 
                      justifyContent: "center", 
                      flexGrow: 1, 
                      color: "var(--text-muted)", 
                      fontSize: "0.85rem",
                      border: "1px dashed rgba(255, 255, 255, 0.05)",
                      borderRadius: "8px",
                      minHeight: "100px"
                    }}
                  >
                    No tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </main>

      <TaskModal
        task={editingTask}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveTask}
      />
    </div>
  );
}

export default KanbanBoard;
