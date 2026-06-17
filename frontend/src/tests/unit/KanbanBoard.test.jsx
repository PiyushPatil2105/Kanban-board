import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import React from "react";
import KanbanBoard from "../../components/KanbanBoard";

const mockSocket = {
  on: vi.fn((event, callback) => {
    if (event === "sync:tasks") {
      // simulate default initial tasks sync
      callback([
        {
          id: "task-1",
          title: "Test Task 1",
          description: "This is test task 1",
          status: "ToDo",
          priority: "Low",
          category: "Feature",
          createdAt: new Date().toISOString(),
        },
      ]);
    }
  }),
  emit: vi.fn(),
  disconnect: vi.fn(),
};

vi.mock("socket.io-client", () => {
  return {
    io: vi.fn(() => mockSocket),
  };
});

describe("KanbanBoard Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders Kanban Dashboard title and columns", () => {
    render(<KanbanBoard />);
    
    expect(screen.getByText("Kanban Dashboard")).toBeInTheDocument();
    expect(screen.getByTestId("column-todo")).toBeInTheDocument();
    expect(screen.getByTestId("column-inprogress")).toBeInTheDocument();
    expect(screen.getByTestId("column-done")).toBeInTheDocument();
  });

  test("displays loaded tasks in their correct columns", () => {
    render(<KanbanBoard />);

    expect(screen.getByText("Test Task 1")).toBeInTheDocument();
    expect(screen.getByText("This is test task 1")).toBeInTheDocument();
    expect(screen.getByTestId("count-todo")).toHaveTextContent("1");
    expect(screen.getByTestId("count-inprogress")).toHaveTextContent("0");
  });

  test("opens TaskModal when clicking Add Task button", () => {
    render(<KanbanBoard />);

    const addButton = screen.getByTestId("add-task-btn");
    fireEvent.click(addButton);

    expect(screen.getByTestId("task-modal")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Create Task" })).toBeInTheDocument();
  });
});
