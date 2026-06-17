import { render, screen, fireEvent, act } from "@testing-library/react";
import { vi } from "vitest";
import React from "react";
import KanbanBoard from "../../components/KanbanBoard";

let socketListeners = {};
const mockSocket = {
  on: vi.fn((event, callback) => {
    socketListeners[event] = callback;
  }),
  emit: vi.fn(),
  disconnect: vi.fn(),
};

vi.mock("socket.io-client", () => {
  return {
    io: vi.fn(() => mockSocket),
  };
});

describe("WebSocket Kanban Integration", () => {
  beforeEach(() => {
    socketListeners = {};
    vi.clearAllMocks();
  });

  test("connects to socket and renders initial tasks synced from server", () => {
    render(<KanbanBoard />);

    // Check that connection is initiated
    expect(mockSocket.on).toHaveBeenCalledWith("connect", expect.any(Function));
    expect(mockSocket.on).toHaveBeenCalledWith("disconnect", expect.any(Function));
    expect(mockSocket.on).toHaveBeenCalledWith("sync:tasks", expect.any(Function));

    // Simulate connection event from server (wrapped in act for state update)
    act(() => {
      if (socketListeners["connect"]) {
        socketListeners["connect"]();
      }
    });
    
    // Check connection label updates
    expect(screen.getByTestId("connection-status")).toHaveTextContent("🟢 Connected & Synced");

    // Simulate task synchronization from server (wrapped in act for state update)
    const initialTasks = [
      {
        id: "task-10",
        title: "Database Migration",
        description: "Migrate database structure to version 3",
        status: "ToDo",
        priority: "High",
        category: "Enhancement",
      },
      {
        id: "task-20",
        title: "WebSocket Testing",
        description: "Add comprehensive tests",
        status: "InProgress",
        priority: "Medium",
        category: "Feature",
      },
    ];

    act(() => {
      if (socketListeners["sync:tasks"]) {
        socketListeners["sync:tasks"](initialTasks);
      }
    });

    // Verify task cards render in their correct columns
    expect(screen.getByText("Database Migration")).toBeInTheDocument();
    expect(screen.getByTestId("count-todo")).toHaveTextContent("1");

    expect(screen.getByText("WebSocket Testing")).toBeInTheDocument();
    expect(screen.getByTestId("count-inprogress")).toHaveTextContent("1");
    expect(screen.getByTestId("count-done")).toHaveTextContent("0");
  });

  test("triggers task:create event when adding a task via modal", () => {
    render(<KanbanBoard />);

    // Mock connection
    act(() => {
      if (socketListeners["connect"]) {
        socketListeners["connect"]();
      }
    });

    // Open Modal
    fireEvent.click(screen.getByTestId("add-task-btn"));

    // Populate and submit form
    fireEvent.change(screen.getByTestId("input-title"), { target: { value: "New Dev Task" } });
    fireEvent.change(screen.getByTestId("input-description"), { target: { value: "Integrate mock socket" } });
    fireEvent.change(screen.getByTestId("select-priority"), { target: { value: "Low" } });
    fireEvent.change(screen.getByTestId("select-category"), { target: { value: "Bug" } });

    fireEvent.submit(screen.getByTestId("task-form"));

    // Assert socket event is triggered with payload
    expect(mockSocket.emit).toHaveBeenCalledWith("task:create", {
      title: "New Dev Task",
      description: "Integrate mock socket",
      priority: "Low",
      category: "Bug",
      status: "ToDo",
      attachments: [],
    });
  });

  test("triggers task:delete event when deleting a task", () => {
    render(<KanbanBoard />);
    
    // Mock connection
    act(() => {
      if (socketListeners["connect"]) {
        socketListeners["connect"]();
      }
    });

    // Inject tasks
    const mockTasks = [
      {
        id: "task-44",
        title: "Obsolete Code",
        status: "ToDo",
      },
    ];
    act(() => {
      if (socketListeners["sync:tasks"]) {
        socketListeners["sync:tasks"](mockTasks);
      }
    });

    // Mock confirm dialog
    const confirmSpy = vi.spyOn(window, "confirm").mockImplementation(() => true);

    // Click delete
    fireEvent.click(screen.getByTestId("delete-task-task-44"));

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(mockSocket.emit).toHaveBeenCalledWith("task:delete", "task-44");

    confirmSpy.mockRestore();
  });
});
