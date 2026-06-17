# 📝 Real-Time WebSocket Kanban Board

A modern, collaborative, real-time Kanban board application built with a React frontend and a Node.js + Express backend. The application features live updates, native HTML5 drag-and-drop, responsive layout, task charts, file attachment previews, and a robust test suite covering Unit, Integration, and End-to-End flows.

---

## 📌 Project Overview

This workspace serves as a synchronized project management board. When any user creates, updates, moves, or deletes a task, changes are propagated immediately in real time to all other connected clients using Socket.IO.

### Key Architectural Elements:
*   **Real-time Synchronization**: Instant bidirectional messaging using Socket.IO.
*   **Interactive Analytics**: Live progress charts detailing task distributions across workflow statuses.
*   **Modern CSS Styling**: Sleek glassmorphism effects, variable-driven dark/light theme properties, and micro-interactions.
*   **Comprehensive Test Coverage**: Integrated tests from unit assertions up to full Playwright E2E automation.

---

## 🚀 Key Features

*   **Task Management (CRUD)**: Create, read, update, and delete tasks dynamically.
*   **Interactive Drag and Drop**: Move cards smoothly between **To Do**, **In Progress**, and **Done** columns.
*   **Task Metadata**: 
    *   **Priority Dropdown**: Assign task importance (*Low*, *Medium*, *High*).
    *   **Category Tags**: Categorize tasks (*Bug*, *Feature*, *Enhancement*).
*   **File Attachments**: Upload documents or images directly to task cards, complete with an inline image preview.
*   **Live Analytics**: A real-time data visualization module showcasing completion percentages and column density.

---

## 📂 Project Structure

```markdown
websocket-kanban-vitest-playwright-starter
│── backend/                     # Node.js + Express backend
│   ├── server.js                 # WebSocket setup and server entry point
│   └── package.json              # Backend configuration and dependencies
│
│── frontend/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/           # Reusable UI component modules
│   │   │   ├── KanbanBoard.jsx   # Core workspace board component
│   │   │   ├── TaskCard.jsx      # Individual task display card
│   │   │   ├── TaskModal.jsx     # Dialog modal for task creation/editing
│   │   │   └── TaskChart.jsx     # Analytics component (Recharts/Chart.js)
│   │   ├── tests/                # Test suites
│   │   │   ├── unit/             # Component unit tests (Vitest)
│   │   │   ├── integration/      # Socket event integration tests (Vitest)
│   │   │   └── e2e/              # E2E browser tests (Playwright)
│   │   ├── App.jsx               # Root component container
│   │   ├── index.css             # Unified CSS design system
│   │   └── main.jsx              # React application entry point
│   ├── package.json              # Frontend scripts and dependencies
│   └── vite.config.js            # Vite configurations
```

---

## 🛠️ Installation & Getting Started

Follow these steps to set up the development environment locally:

### 1. Clone the repository and install dependencies

**Backend Setup:**
```bash
cd backend
npm install
```

**Frontend Setup:**
```bash
cd ../frontend
npm install
```

---

## 🏃 Running the Application

To run the application locally, you will need to start both the backend server and frontend development server.

### 1. Start the Backend Server
From the `backend/` directory:
```bash
npm run dev
```
*The server will run on [http://localhost:5000](http://localhost:5000).*

### 2. Start the Frontend Development Server
From the `frontend/` directory:
```bash
npm run dev
```
*The frontend development server will launch (typically at [http://localhost:5173](http://localhost:5173)).*

---

## 🧪 Running Tests

The project includes a robust suite of tests covering components, WebSocket logic, and browser workflows.

All testing scripts are configured in the `frontend/` folder:

### Run Unit and Integration Tests (Vitest)
```bash
npm run test
```

### Run End-to-End (E2E) Tests (Playwright)
Before running E2E tests, ensure both the backend server and frontend dev server are running.
```bash
npm run test:e2e
```

---

## 💡 Evaluation Highlights

*   **Real-time Event Management**: Graceful fallback and robust sync handlers via WebSocket listeners.
*   **Component Architecture**: Clean separation of concerns with atomic, reusable components.
*   **UI/UX Quality**: Modern design system using variables, gradients, and micro-animations.
*   **Test coverage**: Solid unit testing with Vitest/RTL and end-to-end user journeys using Playwright.
